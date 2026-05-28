import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { RegistrationService, RegisterDto } from './registration.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('registrations')
export class RegistrationController {
  constructor(private readonly registrationService: RegistrationService) {}

  @UseGuards(JwtAuthGuard)
  @Get('campaign/:campaignId')
  async findByCampaignId(@Param('campaignId') campaignId: string) {
    return this.registrationService.findByCampaignId(campaignId);
  }

  @Post('register')
  async register(@Body() data: RegisterDto) {
    return this.registrationService.register(data);
  }
}
