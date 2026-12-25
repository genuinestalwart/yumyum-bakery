import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service.js';
import {
	OrderType,
	ScheduleDay,
	ScheduleSlot,
} from 'prisma/generated/enums.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import {
	cronOptions,
	dateTimeOptions,
	include,
	serializeSubscription,
} from '../subscriptions.utils.js';
import { OrdersService } from 'src/orders/services/orders.service.js';
import { OrderedItemDto } from 'src/orders/dto/create-order.dto.js';
import { Cron } from '@nestjs/schedule';
import { LocationDto } from 'src/common/dto/location.dto.js';

@Injectable()
export class ScheduleService {
	private readonly logger = createLogger(ScheduleService.name);

	constructor(
		private readonly ordersService: OrdersService,
		private readonly prismaService: PrismaService,
	) {}

	/**
	 * Runs every 1h from 8am to 1pm and 5pm to 8pm everyday
	 */
	@Cron('0 0 8-13 * * *', cronOptions)
	@Cron('0 0 17-20 * * *', cronOptions)
	async findActiveSubscriptions(): Promise<void> {
		const dayAndHour = new Intl.DateTimeFormat('en-US', dateTimeOptions)
			.format(new Date())
			.replaceAll(',', '');

		const day = dayAndHour.split(' ')[0].toUpperCase() as ScheduleDay;
		const slot = `SLOT_${dayAndHour.split(' ')[1]}` as ScheduleSlot;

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
		orderedItems: OrderedItemDto[],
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
