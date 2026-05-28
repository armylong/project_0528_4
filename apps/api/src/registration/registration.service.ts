import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RegistrationService {
  constructor(private prisma: PrismaService) {}

  async findByCampaignId(campaignId: string) {
    return this.prisma.registration.findMany({
      where: {
        session: {
          campaignId,
        },
      },
      include: {
        session: true,
        checkinCode: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async register(data: RegisterDto) {
    const session = await this.prisma.campaignSession.findUnique({
      where: { id: data.sessionId },
      include: { campaign: true },
    });

    if (!session) {
      throw new NotFoundException('场次不存在');
    }

    if (session.campaign.status !== 'PUBLISHED') {
      throw new BadRequestException('活动未发布');
    }

    if (session.startTime < new Date()) {
      throw new BadRequestException('场次已开始，无法报名');
    }

    return this.prisma.$transaction(async (tx) => {
      const currentSession = await tx.campaignSession.findUnique({
        where: { id: data.sessionId },
      });

      if (!currentSession) {
        throw new NotFoundException('场次不存在');
      }

      if (currentSession.usedCapacity >= currentSession.capacity) {
        throw new BadRequestException('名额已满');
      }

      const existing = await tx.registration.findUnique({
        where: {
          campaignSessionId_phone: {
            campaignSessionId: data.sessionId,
            phone: data.phone,
          },
        },
      });

      if (existing) {
        throw new BadRequestException('您已报名此活动');
      }

      const registration = await tx.registration.create({
        data: {
          campaignSessionId: data.sessionId,
          phone: data.phone,
          name: data.name,
          email: data.email,
          company: data.company,
          jobTitle: data.jobTitle,
        },
      });

      await tx.campaignSession.update({
        where: { id: data.sessionId },
        data: {
          usedCapacity: { increment: 1 },
        },
      });

      await tx.conversionEvent.create({
        data: {
          campaignId: session.campaignId,
          eventType: 'REGISTRATION',
          registrationId: registration.id,
          metadata: {
            phone: data.phone,
            name: data.name,
          },
        },
      });

      return registration;
    });
  }
}

export class RegisterDto {
  sessionId: string;
  phone: string;
  name: string;
  email?: string;
  company?: string;
  jobTitle?: string;
}
