import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { CreateOrderDto, OrderedItemDto } from '../dto/create-order.dto.js';
import { PrismaService } from 'src/prisma/prisma.service.js';
import {
	OrderStatus,
	OrderType,
	PaymentStatus,
} from 'prisma/generated/enums.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { Prisma } from 'prisma/generated/client.js';
import { SORT_BY } from '../orders.types.js';
import { UsersService } from 'src/users/users.service.js';
import {
	calculatePrice,
	firstAndLastStatuses,
	include,
	sanitizeOrderStatuses,
	select,
	serializeOrder,
} from '../orders.utils.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { FindProtectedManyOrdersDto } from '../dto/find-protected-many-orders.dto.js';
import { toConditionalValue } from 'src/common/utils/conditional.util.js';
import { getSortOrder } from 'src/common/utils/sort-order.util.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import { OrderResponseDto } from '../dto/order-response.dto.js';
import { MenuItemsService } from 'src/menu-items/menu-items.service.js';
const { DELIVERY, PICKUP, SUBSCRIPTION, WALK_IN } = OrderType;

@Injectable()
export class OrdersService {
	private readonly logger = createLogger(OrdersService.name);

	constructor(
		private readonly menuItemsService: MenuItemsService,
		private readonly prismaService: PrismaService,
		private readonly usersService: UsersService,
	) {}

	async create(
		dto: CreateOrderDto,
		userId?: string,
	): Promise<OrderResponseDto> {
		const { items, ...rest } = await this.sanitizeOrder(dto, userId);

		if (items.filter((item) => item.quantity > item.inStock).length > 0) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const order = await this.prismaService.$transaction(async (tx) => {
			if (dto.orderType === DELIVERY || dto.orderType === PICKUP) {
				const { customerId } = rest;
				await tx.cartItem.deleteMany({ where: { customerId } });
			}

			await this.menuItemsService.adjustStock(
				false,
				items.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
				tx,
			);

			const orderedItems = items.map((item) => ({
				menuItemId: item.menuItemId,
				price: calculatePrice(
					item.discountFrom,
					item.discountRate,
					item.discountUntil,
					item.price,
				),
				quantity: item.quantity,
			}));

			return await tx.order.create({
				data: {
					amount: orderedItems.reduce(
						(sum, { price, quantity }) => sum.plus(price.times(quantity)),
						new Prisma.Decimal(0),
					),
					...rest,
					orderedItems: { create: orderedItems },
					orderType: dto.orderType,
					orderStatus: firstAndLastStatuses[dto.orderType][0],
					subscriptionId: dto.subscriptionId,
				},
				include,
			});
		});

		return serializeOrder(!!userId, order);
	}

	async findProtectedMany(
		customerId: string,
		dto: FindProtectedManyOrdersDto,
		isCustomer: boolean,
	): Promise<OrderResponseDto[]> {
		const defaultSortBy = dto.sortBy ? SORT_BY[dto.sortBy] : SORT_BY.CREATED_AT;
		const max = dto.maxAmount ?? undefined;
		const min = dto.minAmount ?? undefined;
		const from = dto.fromCreatedAt ?? undefined;
		const to = dto.toCreatedAt ?? undefined;
		const types = dto.types ?? [DELIVERY, PICKUP, SUBSCRIPTION, WALK_IN];
		const { PAID, UNPAID } = PaymentStatus;

		const orders = await this.prismaService.order.findMany({
			include,
			orderBy: { [defaultSortBy]: getSortOrder(dto.sortOrder) },
			skip: dto.page ? (dto.page - 1) * (dto.limit ?? 20) : 0,
			take: dto.limit ?? 20,
			where: {
				amount:
					!isCustomer && (max || min) ? { gte: min, lte: max } : undefined,
				createdAt: from || to ? { gte: from, lte: to } : undefined,
				customerId: isCustomer ? customerId : dto.customerId,
				orderedItems: dto.menuItems
					? { some: { menuItemId: { in: dto.menuItems } } }
					: undefined,
				orderStatus: dto.statuses
					? { in: sanitizeOrderStatuses(isCustomer, dto.statuses, types) }
					: undefined,
				orderType: dto.types ? { in: dto.types } : undefined,
				riderId: isCustomer ? undefined : dto.riderId,
				paymentStatus: toConditionalValue(dto.isPaid, PAID, UNPAID),
			},
		});

		return orders.map((order) => serializeOrder(isCustomer, order));
	}

	async findProtectedOne(
		customerId: string,
		id: string,
		isCustomer: boolean,
	): Promise<OrderResponseDto> {
		const order = await this.prismaService.order.findUniqueOrThrow({
			include,
			where: { id, customerId: isCustomer ? customerId : undefined },
		});

		return serializeOrder(isCustomer, order);
	}

	async assignRider(id: string, riderId: string): Promise<OrderResponseDto> {
		const order = await this.prismaService.order.findUniqueOrThrow({
			select: { orderStatus: true, orderType: true },
			where: { id },
		});

		const { orderStatus, orderType } = order;
		const { IN_TRANSIT, READY } = OrderStatus;
		const isValidType = orderType === DELIVERY || orderType === SUBSCRIPTION;
		const isValidStatus = orderStatus === READY || orderStatus === IN_TRANSIT;

		if (!isValidType || !isValidStatus) {
			this.logger.warn(`Rider can't be assigned to this order | ID: ${id}`);
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		const rider = await this.usersService.findProtectedOne(riderId);

		if (!(rider.role === ROLES.MANAGER || rider.role === ROLES.STAFF)) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}

		this.usersService.ensureNotBlocked(rider.blocked, rider.role);

		const updatedOrder = await this.prismaService.order.update({
			data: { orderStatus: IN_TRANSIT, riderId },
			include,
			where: { id },
		});

		return serializeOrder(false, updatedOrder);
	}

	private async getCustomerId(subscriptionId: string): Promise<string> {
		const sub = await this.prismaService.subscription.findUniqueOrThrow({
			select: { customerId: true },
			where: { id: subscriptionId },
		});

		return sub.customerId;
	}

	private async resolveCartItems(customerId: string) {
		const cartItems = await this.prismaService.cartItem.findMany({
			include: { menuItem: { select } },
			omit: { customerId: true },
			where: { customerId, menuItem: { archivedAt: null, isVisible: true } },
		});

		if (cartItems.length === 0) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}

		return cartItems.map(({ menuItem, menuItemId, quantity }) => {
			return { ...menuItem, menuItemId, quantity };
		});
	}

	private async resolveMenuItems(items: OrderedItemDto[]) {
		const menuItemIds = items.map(({ menuItemId }) => menuItemId);

		if (menuItemIds.length > [...new Set(menuItemIds)].length) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const menuItems = await this.prismaService.menuItem.findMany({
			select,
			where: { archivedAt: null, id: { in: menuItemIds }, isVisible: true },
		});

		if (menuItems.length !== menuItemIds.length) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}

		const menuItemsMap = new Map(
			menuItems.map((menuItem) => [menuItem.id, menuItem]),
		);

		return items.map(({ menuItemId, quantity }) => {
			return { ...menuItemsMap.get(menuItemId)!, menuItemId, quantity };
		});
	}

	private async sanitizeOrder(dto: CreateOrderDto, userId?: string) {
		const { location, orderedItems, subscriptionId } = dto;
		const hasAllFields = !!location && !!orderedItems && !!subscriptionId;
		const isDelivery = dto.orderType === DELIVERY && !!location;
		const isPickup = dto.orderType === PICKUP;
		const isSubscription = dto.orderType === SUBSCRIPTION && hasAllFields;
		const isWalkIn = dto.orderType === WALK_IN && !!orderedItems;

		if (userId && (isDelivery || isPickup)) {
			await this.usersService.ensureVerifiedUser(userId);
			const items = await this.resolveCartItems(userId);
			return { customerId: userId, items, ...(isDelivery ? location : {}) };
		}

		if (!userId && (isSubscription || isWalkIn)) {
			const customerId = isSubscription
				? await this.getCustomerId(subscriptionId)
				: undefined;

			const items = await this.resolveMenuItems(orderedItems);
			return { ...(isSubscription ? location : {}), customerId, items };
		}

		throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
	}
}
