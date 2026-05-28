import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CampaignService, CreateCampaignDto, UpdateCampaignDto } from './campaign.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('campaigns')
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(@Request() req) {
    return this.campaignService.findAll(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.campaignService.findById(id);
  }

  @Get('public/:id')
  async findPublicById(@Param('id') id: string) {
    return this.campaignService.findPublicById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Request() req, @Body() data: CreateCampaignDto) {
    return this.campaignService.create(req.user.userId, data);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() data: UpdateCampaignDto,
  ) {
    return this.campaignService.update(id, req.user.userId, data);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/publish')
  async publish(@Param('id') id: string, @Request() req) {
    return this.campaignService.publish(id, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/close')
  async close(@Param('id') id: string, @Request() req) {
    return this.campaignService.close(id, req.user.userId);
  }
}
