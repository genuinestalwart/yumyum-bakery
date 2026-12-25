import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import {
	CreateSubscriptionDto,
	SubscriptionItemDto,
} from '../dto/create-subscription.dto.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { SubscriptionResponseDto } from '../dto/subscription-response.dto.js';
import { include, serializeSubscription } from '../subscriptions.utils.js';
import { Prisma } from 'prisma/generated/client.js';
import { FindProtectedManySubscriptionsDto } from '../dto/find-protected-many-subscriptions.dto.js';
import { getSortOrder } from 'src/common/utils/sort-order.util.js';
import { UpdateSubscriptionDto } from '../dto/update-subscription.dto.js';
import { UsersService } from 'src/users/users.service.js';

@Injectable()
export class SubscriptionsService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly usersService: UsersService,
	) {}

	async create(
		customerId: string,
		dto: CreateSubscriptionDto,
	): Promise<SubscriptionResponseDto> {
		await this.usersService.ensureVerifiedUser(customerId);
		const { subscriptionItems, location, ...rest } = dto;
		await this.ensureMenuItemsExist(subscriptionItems);

		const subscription = await this.prismaService.subscription.create({
			data: {
				...location,
				...rest,
				customerId,
				subscriptionItems: { create: subscriptionItems },
			},
			include,
		});

		return serializeSubscription(subscription);
	}

	async findProtectedMany(
		customerId: string | undefined,
		dto: FindProtectedManySubscriptionsDto,
	): Promise<SubscriptionResponseDto[]> {
		const subscriptions = await this.prismaService.subscription.findMany({
			include,
			orderBy: { createdAt: getSortOrder(dto.sortOrder) },
			where: {
				customerId: customerId ?? dto.customerId,
				days: dto.days ? { hasSome: dto.days } : undefined,
				slots: dto.slots ? { hasSome: dto.slots } : undefined,
				isActive: dto.isActive,
				isApproved: dto.isApproved,
				subscriptionItems: dto.menuItems
					? { some: { menuItemId: { in: dto.menuItems } } }
					: undefined,
			},
		});

		return subscriptions.map((sub) => serializeSubscription(sub));
	}

	async findProtectedOne(
		id: string,
		customerId?: string,
	): Promise<SubscriptionResponseDto> {
		const sub = await this.prismaService.subscription.findUniqueOrThrow({
			include,
			where: { customerId, id },
		});

		return serializeSubscription(sub);
	}

	async update(
		customerId: string,
		dto: UpdateSubscriptionDto,
		id: string,
	): Promise<SubscriptionResponseDto> {
		const { days, subscriptionItems: items, location, slots } = dto;

		if (!days && !items && !location && !slots) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const subscription = await this.prismaService.subscription.update({
			data: {
				days,
				slots,
				isActive: false,
				isApproved: false,
				...(location ?? {}),
				subscriptionItems: items
					? await this.resolveSubscriptionItems(items, id)
					: undefined,
			},
			include,
			where: { customerId, id },
		});

		return serializeSubscription(subscription);
	}

	async toggleApproval(id: string): Promise<SubscriptionResponseDto> {
		const sub = await this.prismaService.subscription.findUniqueOrThrow({
			include,
			where: { id },
		});

		const { isApproved, hiddenItemsCount } = serializeSubscription(sub);

		if (!isApproved && hiddenItemsCount > 0) {
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		const subscription = await this.prismaService.subscription.update({
			data: {
				isActive: isApproved ? false : undefined,
				isApproved: !isApproved,
			},
			include,
			where: { id },
		});

		return serializeSubscription(subscription);
	}

	async toggleStatus(
		customerId: string,
		id: string,
	): Promise<SubscriptionResponseDto> {
		const sub = await this.prismaService.subscription.findUniqueOrThrow({
			include,
			where: { customerId, id },
		});

		const { hiddenItemsCount } = serializeSubscription(sub);

		if (!sub.isActive && !sub.isApproved) {
			throw new ForbiddenException(ERROR_MESSAGES.FORBIDDEN);
		}

		if (!sub.isActive && hiddenItemsCount > 0) {
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		const subscription = await this.prismaService.subscription.update({
			data: { isActive: !sub.isActive },
			include,
			where: { customerId, id },
		});

		return serializeSubscription(subscription);
	}

	async purge(customerId: string): Promise<void> {
		await this.prismaService.subscription.deleteMany({ where: { customerId } });
	}

	async delete(customerId: string, id: string): Promise<void> {
		await this.prismaService.subscription.delete({ where: { customerId, id } });
	}

	async prune(customerId: string, subscriptionId: string): Promise<void> {
		await this.prismaService.subscriptionItem.deleteMany({
			where: {
				menuItem: { isVisible: false },
				subscription: { customerId },
				subscriptionId,
			},
		});
	}

	private async ensureMenuItemsExist(
		items: SubscriptionItemDto[],
	): Promise<void> {
		const menuItemIds = items.map(({ menuItemId }) => menuItemId);

		if (menuItemIds.length > [...new Set(menuItemIds)].length) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const menuItems = await this.prismaService.menuItem.findMany({
			where: { archivedAt: null, id: { in: menuItemIds }, isVisible: true },
		});

		if (items.length !== menuItems.length) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}
	}

	private async resolveSubscriptionItems(
		items: SubscriptionItemDto[],
		subscriptionId: string,
	): Promise<Prisma.SubscriptionItemUpdateManyWithoutSubscriptionNestedInput> {
		await this.ensureMenuItemsExist(items);
		const menuItemIds = items.map(({ menuItemId }) => menuItemId);

		return {
			deleteMany: { menuItemId: { notIn: menuItemIds } },
			upsert: items.map(({ menuItemId, quantity }) => ({
				create: { menuItemId, quantity },
				update: { quantity },
				where: { subscriptionId_menuItemId: { menuItemId, subscriptionId } },
			})),
		};
	}
}
