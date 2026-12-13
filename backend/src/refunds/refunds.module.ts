import { Module } from '@nestjs/common';
import { RefundsService } from './refunds.service';
import { RefundsController } from './refunds.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { StripeModule } from 'src/stripe/stripe.module';

@Module({
	controllers: [RefundsController],
	imports: [PrismaModule, StripeModule],
	providers: [RefundsService],
})
export class RefundsModule {}
