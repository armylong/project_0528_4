import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getCampaignStats(campaignId: string) {
    const [registrations, checkins, leads] = await Promise.all([
      this.prisma.conversionEvent.count({
        where: {
          campaignId,
          eventType: 'REGISTRATION',
        },
      }),
      this.prisma.conversionEvent.count({
        where: {
          campaignId,
          eventType: 'CHECKIN',
        },
      }),
      this.prisma.conversionEvent.count({
        where: {
          campaignId,
          eventType: 'LEAD_CONVERSION',
        },
      }),
    ]);

    return {
      registrations,
      checkins,
      leads,
      registrationToCheckinRate: registrations > 0 ? (checkins / registrations * 100).toFixed(1) : '0',
      checkinToLeadRate: checkins > 0 ? (leads / checkins * 100).toFixed(1) : '0',
      overallRate: registrations > 0 ? (leads / registrations * 100).toFixed(1) : '0',
    };
  }

  async getConversionFunnel(campaignId: string) {
    const [registrations, checkins, leads] = await Promise.all([
      this.prisma.conversionEvent.count({
        where: {
          campaignId,
          eventType: 'REGISTRATION',
        },
      }),
      this.prisma.conversionEvent.count({
        where: {
          campaignId,
          eventType: 'CHECKIN',
        },
      }),
      this.prisma.conversionEvent.count({
        where: {
          campaignId,
          eventType: 'LEAD_CONVERSION',
        },
      }),
    ]);

    return {
      steps: [
        {
          name: '报名',
          count: registrations,
          percentage: 100,
        },
        {
          name: '签到',
          count: checkins,
          percentage: registrations > 0 ? parseFloat(((checkins / registrations) * 100).toFixed(1)) : 0,
        },
        {
          name: '线索',
          count: leads,
          percentage: checkins > 0 ? parseFloat(((leads / checkins) * 100).toFixed(1)) : 0,
        },
      ],
    };
  }
}
