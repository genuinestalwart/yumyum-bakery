import { Module } from '@nestjs/common';
import { OrdersService } from './services/orders.service';
import { StatusesService } from './services/statuses.service';
import { OrdersController } from './orders.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { UsersModule } from 'src/users/users.module';
import { PaymentService } from './services/payment.service';
import { StripeModule } from 'src/stripe/stripe.module';

@Module({
	controllers: [OrdersController],
	exports: [OrdersService],
	imports: [PrismaModule, StripeModule, UsersModule],
	providers: [OrdersService, PaymentService, StatusesService],
})
export class OrdersModule {}
