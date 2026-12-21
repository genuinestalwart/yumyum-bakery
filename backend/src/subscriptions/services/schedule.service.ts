import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrderType, ScheduleDay, ScheduleSlot } from 'prisma/generated/enums';
import { createLogger } from 'src/common/utils/logger.util';
import { include, serializeSubscription } from '../subscriptions.utils';
import { OrdersService } from 'src/orders/services/orders.service';
import { CreateOrderedItemDto } from 'src/orders/dto/create-order.dto';
import { Cron } from '@nestjs/schedule';
import { ENV } from 'src/config/env';
import { LocationDto } from 'src/common/dto/location.dto';

@Injectable()
export class ScheduleService {
	constructor(
		private readonly ordersService: OrdersService,
		private readonly prismaService: PrismaService,
	) {}

	private readonly logger = createLogger(ScheduleService.name);

	/**
	 * Runs every 1h from 8am to 8pm everyday
	 * 1. Checks current time and ensures valid slot
	 * 2. Gets subscriptions with subscriptionItems which have this slot
	 * 3. Schedules orders if any subscriptions found for this slot
	 */
	@Cron('0 0 8-20 * * *', {
		disabled: !ENV.SCHEDULE_ORDERS,
		name: 'schedule_orders',
		timeZone: ENV.TIMEZONE,
		waitForCompletion: true,
	})
	async findActiveSubscriptions(): Promise<void> {
		const dayAndHour = new Intl.DateTimeFormat('en-US', {
			timeZone: ENV.TIMEZONE,
			weekday: 'long',
			hour: '2-digit',
			hour12: false,
		})
			.format(new Date())
			.replaceAll(',', '');

		const day = dayAndHour.split(' ')[0].toUpperCase() as ScheduleDay;
		const hour = dayAndHour.split(' ')[1];

		if (Number(hour) < 8 || 20 < Number(hour)) {
			this.logger.log(`No valid slot found to schedule orders, skipping...`);
			return;
		}

		const slot = `SLOT_${hour}` as ScheduleSlot;

		const subscriptions = await this.prismaService.subscription.findMany({
			include,
			where: { days: { has: day }, isActive: true, slots: { has: slot } },
		});

		if (subscriptions.length === 0) {
			this.logger.log(`No subscriptions found to schedule orders, skipping...`);
			return;
		}

		this.logger.log(`Subscriptions found, scheduling orders...`);

		subscriptions.forEach(async (sub) => {
			const { id, location, subscriptionItems } = serializeSubscription(sub);
			await this.scheduleOrder(location, subscriptionItems, id);
		});
	}

	private async scheduleOrder(
		location: LocationDto,
		orderedItems: CreateOrderedItemDto[],
		id: string,
	): Promise<void> {
		try {
			const order = await this.ordersService.create({
				location,
				orderedItems,
				orderType: OrderType.SUBSCRIPTION,
				subscriptionId: id,
			});

			this.logger.log(`Order scheduled | ID: ${order.id}`);
		} catch (error) {
			const stack = error instanceof Error ? error.stack : String(error);
			this.logger.error(`Failed to schedule an order | ID: ${id}`, stack);
		}
	}
}
