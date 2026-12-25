import { Prisma } from 'prisma/generated/client.js';
import { SubscriptionResponseDto } from './dto/subscription-response.dto.js';
import { CronOptions } from '@nestjs/schedule';
import { ENV } from 'src/config/env.js';

export const cronOptions: CronOptions = {
	disabled: !ENV.SCHEDULE_ORDERS,
	timeZone: ENV.TIMEZONE,
	waitForCompletion: true,
};

export const dateTimeOptions: Intl.DateTimeFormatOptions = {
	timeZone: ENV.TIMEZONE,
	weekday: 'long',
	hour: '2-digit',
	hour12: false,
};

export const include = {
	subscriptionItems: {
		include: { menuItem: { select: { archivedAt: true, isVisible: true } } },
		omit: { subscriptionId: true },
	},
} satisfies Prisma.SubscriptionInclude;

export const serializeSubscription = (
	subscription: Prisma.SubscriptionGetPayload<{ include: typeof include }>,
): SubscriptionResponseDto => {
	const {
		deliveryCity,
		deliveryLatitude,
		deliveryLongitude,
		deliveryPostalCode,
		deliveryStreet,
		subscriptionItems,
		...rest
	} = subscription;

	return {
		...rest,
		hiddenItemsCount: subscriptionItems.filter(
			({ menuItem }) => menuItem.archivedAt !== null || !menuItem.isVisible,
		).length,
		location: {
			deliveryCity,
			deliveryLatitude,
			deliveryLongitude,
			deliveryPostalCode,
			deliveryStreet,
		},
		subscriptionItems: subscriptionItems
			.map(({ menuItem, ...rest }) => ({ ...rest, ...menuItem }))
			.filter(({ archivedAt, isVisible }) => archivedAt === null && isVisible)
			.map(({ archivedAt, isVisible, ...rest }) => rest),
	};
};
