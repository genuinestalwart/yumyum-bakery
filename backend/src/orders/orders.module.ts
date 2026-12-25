import { Module } from '@nestjs/common';
import { OrdersService } from './services/orders.service.js';
import { PaymentService } from './services/payment.service.js';
import { StatusesService } from './services/statuses.service.js';
import { OrdersController } from './orders.controller.js';
import { MenuItemsModule } from 'src/menu-items/menu-items.module.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';
import { ResendModule } from 'src/resend/resend.module.js';
import { StripeModule } from 'src/stripe/stripe.module.js';
import { UsersModule } from 'src/users/users.module.js';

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
