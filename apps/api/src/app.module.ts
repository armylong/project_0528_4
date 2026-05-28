import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { CampaignModule } from './campaign/campaign.module';
import { RegistrationModule } from './registration/registration.module';
import { CheckinModule } from './checkin/checkin.module';
import { LeadModule } from './lead/lead.module';
import { StatsModule } from './stats/stats.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'dev-secret-key',
      signOptions: { expiresIn: '1d' },
    }),
    PrismaModule,
    AuthModule,
    CampaignModule,
    RegistrationModule,
    CheckinModule,
    LeadModule,
    StatsModule,
  ],
})
export class AppModule {}
