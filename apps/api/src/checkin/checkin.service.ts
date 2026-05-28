import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class CheckinService {
  constructor(private prisma: PrismaService) {}

  async generateCode(registrationId: string) {
    const registration = await this.prisma.registration.findUnique({
      where: { id: registrationId },
      include: {
        checkinCode: true,
        session: true,
      },
    });

    if (!registration) {
      throw new NotFoundException('报名记录不存在');
    }

    if (registration.checkinCode) {
      return registration.checkinCode;
    }

    const code = this.generateUniqueCode();

    return this.prisma.checkinCode.create({
      data: {
        registrationId: registration.id,
        campaignSessionId: registration.campaignSessionId,
        code,
      },
    });
  }

  async verifyCode(code: string) {
    const checkinCode = await this.prisma.checkinCode.findUnique({
      where: { code },
      include: {
        registration: true,
        session: {
          include: {
            campaign: true,
          },
        },
      },
    });

    if (!checkinCode) {
      throw new NotFoundException('核销码无效');
    }

    if (checkinCode.used) {
      return {
        success: true,
        message: '已签到',
        registration: checkinCode.registration,
        alreadyCheckedIn: true,
      };
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedCode = await tx.checkinCode.update({
        where: { id: checkinCode.id },
        data: {
          used: true,
          usedAt: new Date(),
        },
        include: {
          registration: true,
          session: {
            include: {
              campaign: true,
            },
          },
        },
      });

      await tx.conversionEvent.create({
        data: {
          campaignId: updatedCode.session.campaignId,
          eventType: 'CHECKIN',
          registrationId: updatedCode.registrationId,
          checkinCodeId: updatedCode.id,
          metadata: {
            code: updatedCode.code,
            phone: updatedCode.registration.phone,
            name: updatedCode.registration.name,
          },
        },
      });

      return {
        success: true,
        message: '签到成功',
        registration: updatedCode.registration,
        alreadyCheckedIn: false,
      };
    });
  }

  private generateUniqueCode(): string {
    return randomBytes(4).toString('hex').toUpperCase();
  }
}
