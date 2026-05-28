import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CampaignService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.campaign.findMany({
      where: { organizerId: userId },
      include: {
        sessions: {
          orderBy: { startTime: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        sessions: {
          orderBy: { startTime: 'asc' },
        },
      },
    });

    if (!campaign) {
      throw new NotFoundException('活动不存在');
    }

    return campaign;
  }

  async findPublicById(id: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        sessions: {
          where: {
            startTime: {
              gte: new Date(),
            },
          },
          orderBy: { startTime: 'asc' },
        },
      },
    });

    if (!campaign || campaign.status !== 'PUBLISHED') {
      throw new NotFoundException('活动不存在或未发布');
    }

    return campaign;
  }

  async create(userId: string, data: CreateCampaignDto) {
    return this.prisma.campaign.create({
      data: {
        title: data.title,
        description: data.description,
        status: 'DRAFT',
        organizerId: userId,
        sessions: {
          create: data.sessions.map((session) => ({
            name: session.name,
            startTime: new Date(session.startTime),
            endTime: new Date(session.endTime),
            capacity: session.capacity,
            location: session.location,
          })),
        },
      },
      include: {
        sessions: true,
      },
    });
  }

  async update(id: string, userId: string, data: UpdateCampaignDto) {
    const campaign = await this.findById(id);

    if (campaign.organizerId !== userId) {
      throw new BadRequestException('无权修改此活动');
    }

    if (campaign.status === 'PUBLISHED') {
      throw new BadRequestException('已发布的活动不可修改');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
      },
      include: {
        sessions: true,
      },
    });
  }

  async publish(id: string, userId: string) {
    const campaign = await this.findById(id);

    if (campaign.organizerId !== userId) {
      throw new BadRequestException('无权发布此活动');
    }

    if (campaign.sessions.length === 0) {
      throw new BadRequestException('活动至少需要一个场次');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: { status: 'PUBLISHED' },
      include: {
        sessions: true,
      },
    });
  }

  async close(id: string, userId: string) {
    const campaign = await this.findById(id);

    if (campaign.organizerId !== userId) {
      throw new BadRequestException('无权关闭此活动');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: { status: 'CLOSED' },
      include: {
        sessions: true,
      },
    });
  }
}

export class CreateCampaignDto {
  title: string;
  description?: string;
  sessions: {
    name: string;
    startTime: string;
    endTime: string;
    capacity: number;
    location?: string;
  }[];
}

export class UpdateCampaignDto {
  title?: string;
  description?: string;
}
