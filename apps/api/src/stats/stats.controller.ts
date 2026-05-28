import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('campaign/:campaignId')
  async getCampaignStats(@Param('campaignId') campaignId: string) {
    return this.statsService.getCampaignStats(campaignId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('funnel/:campaignId')
  async getConversionFunnel(@Param('campaignId') campaignId: string) {
    return this.statsService.getConversionFunnel(campaignId);
  }
}
