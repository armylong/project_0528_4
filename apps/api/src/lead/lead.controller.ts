import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
} from '@nestjs/common';
import { LeadService } from './lead.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('leads')
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll() {
    return this.leadService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('campaign/:campaignId')
  async findAllByCampaignId(@Param('campaignId') campaignId: string) {
    return this.leadService.findAllByCampaignId(campaignId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('convert/:registrationId')
  async convertToLead(@Param('registrationId') registrationId: string) {
    return this.leadService.convertToLead(registrationId);
  }
}
