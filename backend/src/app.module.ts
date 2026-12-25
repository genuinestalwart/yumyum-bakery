import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { Auth0Module } from './auth0/auth0.module.js';
import { CartModule } from './cart/cart.module.js';
import { ConfigModule } from '@nestjs/config';
import { CustomersModule } from './customers/customers.module.js';
import { EmployeesModule } from './employees/employees.module.js';
import { InternalModule } from './internal/internal.module.js';
import { MenuCategoriesModule } from './menu-categories/menu-categories.module.js';
import { MenuItemsModule } from './menu-items/menu-items.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { RefundsModule } from './refunds/refunds.module.js';
import { ResendModule } from './resend/resend.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { StripeModule } from './stripe/stripe.module.js';
import { SubscriptionsModule } from './subscriptions/subscriptions.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
	imports: [
		Auth0Module,
		CartModule,
		ConfigModule.forRoot({ isGlobal: true }),
		CustomersModule,
		EmployeesModule,
		InternalModule,
		MenuCategoriesModule,
		MenuItemsModule,
		OrdersModule,
		PrismaModule,
		RefundsModule,
		ResendModule,
		ReviewsModule,
		ScheduleModule.forRoot(),
		StripeModule,
		SubscriptionsModule,
		UsersModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
