import { Module } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { StripeController } from './stripe.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
	controllers: [StripeController],
	exports: [StripeService],
	imports: [PrismaModule],
	providers: [StripeService],
})
export class StripeModule {}
