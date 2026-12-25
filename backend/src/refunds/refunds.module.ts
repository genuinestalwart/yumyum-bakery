import { Module } from '@nestjs/common';
import { RefundsService } from './refunds.service.js';
import { RefundsController } from './refunds.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';
import { ResendModule } from 'src/resend/resend.module.js';
import { StripeModule } from 'src/stripe/stripe.module.js';

@Module({
	controllers: [RefundsController],
	imports: [PrismaModule, ResendModule, StripeModule],
	providers: [RefundsService],
})
export class RefundsModule {}
