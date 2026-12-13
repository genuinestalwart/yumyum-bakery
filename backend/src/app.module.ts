import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Auth0Module } from './auth0/auth0.module';
import { CartItemsModule } from './cart-items/cart-items.module';
import { ConfigModule } from '@nestjs/config';
import { CustomersModule } from './customers/customers.module';
import { EmployeesModule } from './employees/employees.module';
import { InternalModule } from './internal/internal.module';
import { MenuCategoriesModule } from './menu-categories/menu-categories.module';
import { MenuItemsModule } from './menu-items/menu-items.module';
import { OrdersModule } from './orders/orders.module';
import { PrismaModule } from './prisma/prisma.module';
import { RefundsModule } from './refunds/refunds.module';
import { ReviewsModule } from './reviews/reviews.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { StripeModule } from './stripe/stripe.module';
import { ScheduleModule } from '@nestjs/schedule';
import { UsersModule } from './users/users.module';

@Module({
	imports: [
		Auth0Module,
		CartItemsModule,
		ConfigModule.forRoot({ isGlobal: true }),
		CustomersModule,
		EmployeesModule,
		InternalModule,
		MenuCategoriesModule,
		MenuItemsModule,
		OrdersModule,
		PrismaModule,
		UsersModule,
		RefundsModule,
		ReviewsModule,
		ScheduleModule.forRoot(),
		StripeModule,
		SubscriptionsModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
