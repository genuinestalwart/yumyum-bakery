import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Auth0Module } from './auth0/auth0.module';
import { CartModule } from './cart/cart.module';
import { ConfigModule } from '@nestjs/config';
import { CustomersModule } from './customers/customers.module';
import { EmployeesModule } from './employees/employees.module';
import { InternalModule } from './internal/internal.module';
import { MenuCategoriesModule } from './menu-categories/menu-categories.module';
import { MenuItemsModule } from './menu-items/menu-items.module';
import { OrdersModule } from './orders/orders.module';
import { PrismaModule } from './prisma/prisma.module';
import { RefundsModule } from './refunds/refunds.module';
import { ResendModule } from './resend/resend.module';
import { ReviewsModule } from './reviews/reviews.module';
import { ScheduleModule } from '@nestjs/schedule';
import { StripeModule } from './stripe/stripe.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { UsersModule } from './users/users.module';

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
