import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LeadService {
  constructor(private prisma: PrismaService) {}

  async findAllByCampaignId(campaignId: string) {
    return this.prisma.lead.findMany({
      where: { campaignId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.lead.findMany({
      include: {
        campaign: {
          select: { id: true, title: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async convertToLead(registrationId: string) {
    const registration = await this.prisma.registration.findUnique({
      where: { id: registrationId },
      include: {
        session: true,
      },
    });

    if (!registration) {
      throw new NotFoundException('报名记录不存在');
    }

    const existingLead = await this.prisma.lead.findUnique({
      where: { registrationId },
    });

    if (existingLead) {
      return existingLead;
    }

    return this.prisma.$transaction(async (tx) => {
      const lead = await tx.lead.create({
        data: {
          campaignId: registration.session.campaignId,
          registrationId: registration.id,
          name: registration.name,
          phone: registration.phone,
          email: registration.email,
          company: registration.company,
          jobTitle: registration.jobTitle,
          customFields: registration.customFields,
          status: 'NEW',
        },
      });

      await tx.conversionEvent.create({
        data: {
          campaignId: registration.session.campaignId,
          eventType: 'LEAD_CONVERSION',
          registrationId: registration.id,
          leadId: lead.id,
          metadata: {
            phone: registration.phone,
            name: registration.name,
          },
        },
      });

      return lead;
    });
  }
}
