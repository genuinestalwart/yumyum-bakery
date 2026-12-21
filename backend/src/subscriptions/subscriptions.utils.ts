import { Prisma } from 'prisma/generated/client';
import { SubscriptionResponseDto } from './dto/subscription-response.dto';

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
