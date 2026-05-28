import {
  Controller,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CheckinService } from './checkin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('checkin')
export class CheckinController {
  constructor(private readonly checkinService: CheckinService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate/:registrationId')
  async generateCode(@Param('registrationId') registrationId: string) {
    return this.checkinService.generateCode(registrationId);
  }

  @Post('verify')
  async verifyCode(@Body() data: { code: string }) {
    return this.checkinService.verifyCode(data.code);
  }
}
