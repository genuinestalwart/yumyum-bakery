import { Module } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { StripeController } from './stripe.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ResendModule } from 'src/resend/resend.module';

@Module({
	controllers: [StripeController],
	exports: [StripeService],
	imports: [PrismaModule, ResendModule],
	providers: [StripeService],
})
export class StripeModule {}
