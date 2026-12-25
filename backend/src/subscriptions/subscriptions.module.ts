import { Module } from '@nestjs/common';
import { SubscriptionsService } from './services/subscriptions.service.js';
import { SubscriptionsController } from './subscriptions.controller.js';
import { OrdersModule } from 'src/orders/orders.module.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';
import { ScheduleService } from './services/schedule.service.js';
import { UsersModule } from 'src/users/users.module.js';

@Module({
	controllers: [SubscriptionsController],
	imports: [OrdersModule, PrismaModule, UsersModule],
	providers: [ScheduleService, SubscriptionsService],
})
export class SubscriptionsModule {}
