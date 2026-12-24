import { Module } from '@nestjs/common';
import { OrdersService } from './services/orders.service';
import { PaymentService } from './services/payment.service';
import { StatusesService } from './services/statuses.service';
import { OrdersController } from './orders.controller';
import { MenuItemsModule } from 'src/menu-items/menu-items.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ResendModule } from 'src/resend/resend.module';
import { StripeModule } from 'src/stripe/stripe.module';
import { UsersModule } from 'src/users/users.module';

@Module({
	controllers: [OrdersController],
	exports: [OrdersService],
	imports: [
		MenuItemsModule,
		PrismaModule,
		ResendModule,
		StripeModule,
		UsersModule,
	],
	providers: [OrdersService, PaymentService, StatusesService],
})
export class OrdersModule {}
