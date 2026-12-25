import { Module } from '@nestjs/common';
import { StripeService } from './stripe.service.js';
import { StripeController } from './stripe.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';
import { ResendModule } from 'src/resend/resend.module.js';

@Module({
	controllers: [StripeController],
	exports: [StripeService],
	imports: [PrismaModule, ResendModule],
	providers: [StripeService],
})
export class StripeModule {}
