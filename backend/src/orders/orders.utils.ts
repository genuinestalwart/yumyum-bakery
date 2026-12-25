import { Prisma } from 'prisma/generated/client.js';
import { OrderStatus, OrderType } from 'prisma/generated/enums.js';
import { QUERY_STATUSES, type QueryStatus } from './orders.types.js';
import { OrderResponseDto } from './dto/order-response.dto.js';
const { DELIVERY, PICKUP, SUBSCRIPTION, WALK_IN } = OrderType;

const {
	ACCEPTED,
	CANCELLED,
	COMPLETED,
	DELIVERED,
	FAILED,
	IN_TRANSIT,
	PENDING,
	PICKED_UP,
	PREPARING,
	READY,
	REJECTED,
} = OrderStatus;

export const include = {
	orderedItems: { omit: { orderId: true } },
	refunds: { omit: { orderId: true } },
	review: { omit: { customerId: true, menuItemId: true, orderId: true } },
} satisfies Prisma.OrderInclude;

export const select = {
	discountFrom: true,
	discountRate: true,
	discountUntil: true,
	id: true,
	inStock: true,
	price: true,
} satisfies Prisma.MenuItemSelect;

export const firstAndLastStatuses: Record<OrderType, OrderStatus[]> = {
	[DELIVERY]: [PENDING, DELIVERED],
	[PICKUP]: [PENDING, PICKED_UP],
	[SUBSCRIPTION]: [ACCEPTED, DELIVERED],
	[WALK_IN]: [ACCEPTED, COMPLETED],
} as const;

export const serializeOrder = (
	isCustomer: boolean,
	order: Prisma.OrderGetPayload<{ include: typeof include }>,
): OrderResponseDto => {
	const {
		amount,
		deliveryCity,
		deliveryLatitude,
		deliveryLongitude,
		deliveryPostalCode,
		deliveryStreet,
		orderedItems,
		refunds,
		verificationCode,
		...rest
	} = order;

	return {
		...rest,
		amount: amount.toFixed(2),
		location:
			order.orderType === DELIVERY || order.orderType === SUBSCRIPTION
				? {
						deliveryCity: deliveryCity!,
						deliveryLatitude: deliveryLatitude!,
						deliveryLongitude: deliveryLongitude!,
						deliveryPostalCode: deliveryPostalCode!,
						deliveryStreet: deliveryStreet!,
					}
				: null,
		orderedItems: orderedItems.map(({ price, ...others }) => {
			return { price: price.toFixed(2), ...others };
		}),
		refunds: refunds.map(({ amount, ...others }) => {
			return { amount: amount.toFixed(2), ...others };
		}),
		verificationCode: isCustomer ? verificationCode : null,
	};
};

export const getStatusCycles = (isCustomer: boolean) => {
	const completed = isCustomer ? [] : [COMPLETED];
	const forAllTypes = [ACCEPTED, CANCELLED];
	const forCustomer = [PREPARING, READY, FAILED];
	const forEmployee = [PENDING, REJECTED];
	const forRider = [IN_TRANSIT, DELIVERED];

	return {
		[DELIVERY]: [...forAllTypes, ...forCustomer, ...forEmployee, ...forRider],
		[PICKUP]: [...forAllTypes, ...forCustomer, ...forEmployee, PICKED_UP],
		[SUBSCRIPTION]: [...forAllTypes, ...forCustomer, ...forRider],
		[WALK_IN]: [...completed, ...forAllTypes],
	};
};

export const calculatePrice = (
	discountFrom: Date | null,
	discountRate: number,
	discountUntil: Date | null,
	price: Prisma.Decimal,
) => {
	const now = Date.now();
	const from = discountFrom ? discountFrom.getTime() : now + 300000;
	const until = discountUntil ? discountUntil.getTime() : now + 600000;

	if (from < now && now < until) {
		return price.minus(price.times(discountRate).dividedBy(100));
	}

	return price;
};

export const sanitizeOrderStatuses = (
	isCustomer: boolean,
	statuses: QueryStatus[],
	types: OrderType[],
): OrderStatus[] => {
	const statusCycles = getStatusCycles(isCustomer);

	const sanitizedStatuses: OrderStatus[] = statuses.flatMap((status) => {
		if (status === QUERY_STATUSES.FINISHED) {
			return [...(isCustomer ? [] : [COMPLETED]), DELIVERED, PICKED_UP];
		}

		if (status === QUERY_STATUSES.ONGOING) {
			return [PENDING, PREPARING, READY, IN_TRANSIT];
		}

		return [status];
	});

	const filteredByTypes = [
		...new Set(types.flatMap((orderType) => statusCycles[orderType])),
	];

	return sanitizedStatuses.filter((status) => filteredByTypes.includes(status));
};

export const validateOrderStatus = (
	nextStatus: OrderStatus,
	previousStatus: OrderStatus,
	orderType: OrderType,
): boolean => {
	const allOrderTypes = [DELIVERY, PICKUP, SUBSCRIPTION, WALK_IN];

	type StatusChain = Partial<
		Record<OrderStatus, Partial<Record<OrderStatus, OrderType[]>>>
	>;

	const statusChain: StatusChain = {
		[ACCEPTED]: { [PENDING]: [DELIVERY, SUBSCRIPTION] },
		[REJECTED]: { [PENDING]: [DELIVERY, SUBSCRIPTION] },
		[COMPLETED]: { [ACCEPTED]: [WALK_IN] },
		[PREPARING]: { [ACCEPTED]: [DELIVERY, PICKUP, SUBSCRIPTION] },
		[READY]: { [PREPARING]: [DELIVERY, PICKUP, SUBSCRIPTION] },
		[PICKED_UP]: { [READY]: [PICKUP] },
		[DELIVERED]: { [IN_TRANSIT]: [DELIVERY, SUBSCRIPTION] },
		[FAILED]: { [IN_TRANSIT]: [DELIVERY, SUBSCRIPTION] },
		[CANCELLED]: { [PENDING]: allOrderTypes, [ACCEPTED]: allOrderTypes },
	};

	const validOrderTypes = statusChain[nextStatus]![previousStatus];
	return validOrderTypes && validOrderTypes.includes(orderType) ? true : false;
};

export const generateVerificationCode = (): string => {
	return Math.floor(100000 + Math.random() * 900000).toString();
};
