import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';
import { CreateMenuItemDto } from './dto/create-menu-item.dto.js';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto.js';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { Prisma } from 'prisma/generated/client.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import {
	AdjustMenuItemStockDto,
	UpdateMenuItemStockDto,
} from './dto/update-menu-item-stock.dto.js';
import { ProtectedMenuItemResponseDto } from './dto/protected-menu-item-response.dto.js';
import { PublicMenuItemResponseDto } from './dto/public-menu-item.response.dto.js';
import { FindProtectedManyMenuItemsDto } from './dto/find-protected-many-menu-items.dto.js';
import { FindPublicManyMenuItemsDto } from './dto/find-public-many-menu-items.dto.js';
import { SORT_BY } from './menu-items.types.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import {
	getMenuItemsWhere,
	include,
	omit,
	sanitizeMenuItem,
	serializeProtectedMenuItem,
	serializePublicMenuItem,
} from './menu-items.utils.js';
import { toConditionalValue } from 'src/common/utils/conditional.util.js';
import { getSortOrder } from 'src/common/utils/sort-order.util.js';
import { ApplyDiscountDto } from './dto/apply-discount.dto.js';

@Injectable()
export class MenuItemsService {
	private readonly logger = createLogger(MenuItemsService.name);
	constructor(private readonly prismaService: PrismaService) {}

	async create(dto: CreateMenuItemDto): Promise<ProtectedMenuItemResponseDto> {
		const menuItem = await this.prismaService.menuItem.create({
			data: sanitizeMenuItem(dto) as Prisma.MenuItemCreateInput,
			include,
		});

		return serializeProtectedMenuItem(menuItem);
	}

	async findProtectedMany(
		dto: FindProtectedManyMenuItemsDto,
	): Promise<ProtectedMenuItemResponseDto[]> {
		const { isArchived, isVisible, ...rest } = dto;

		const menuItems = await this.prismaService.menuItem.findMany({
			include,
			orderBy: { name: 'asc' },
			where: {
				...getMenuItemsWhere(rest),
				archivedAt: toConditionalValue(isArchived, { not: null }, null),
				isVisible,
			},
		});

		return menuItems.map((item) => serializeProtectedMenuItem(item));
	}

	async findPublicMany(
		dto: FindPublicManyMenuItemsDto,
	): Promise<PublicMenuItemResponseDto[]> {
		const { maxPrepTime, minPrepTime } = dto;
		const prepTimeRange = { gte: minPrepTime, lte: maxPrepTime };
		const gte = dto.minPrice ? new Prisma.Decimal(dto.minPrice) : undefined;
		const lte = dto.maxPrice ? new Prisma.Decimal(dto.maxPrice) : undefined;
		const defaultSortBy = dto.sortBy ? SORT_BY[dto.sortBy] : SORT_BY.POPULARITY;

		const menuItems = await this.prismaService.menuItem.findMany({
			include,
			omit,
			orderBy: { [defaultSortBy]: getSortOrder(dto.sortOrder) },
			where: {
				...getMenuItemsWhere(dto),
				archivedAt: null,
				isVisible: true,
				prepTime: maxPrepTime || minPrepTime ? prepTimeRange : undefined,
				price: gte || lte ? { gte, lte } : undefined,
				publishedAt: { not: null },
			},
		});

		return menuItems.map((item) => serializePublicMenuItem(item));
	}

	async findProtectedOne(id: string): Promise<ProtectedMenuItemResponseDto> {
		const menuItem = await this.prismaService.menuItem.findUniqueOrThrow({
			include,
			where: { id },
		});

		return serializeProtectedMenuItem(menuItem);
	}

	async findPublicOne(id: string): Promise<PublicMenuItemResponseDto> {
		const menuItem = await this.prismaService.menuItem.findUniqueOrThrow({
			include,
			omit,
			where: { id, isVisible: true, publishedAt: { not: null } },
		});

		return serializePublicMenuItem(menuItem);
	}

	async update(
		dto: UpdateMenuItemDto,
		id: string,
	): Promise<ProtectedMenuItemResponseDto> {
		if (Object.keys(dto).length === 0) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		return this.updateAndSerialize(sanitizeMenuItem(dto), id);
	}

	async updateStock(
		dto: UpdateMenuItemStockDto,
		id: string,
	): Promise<ProtectedMenuItemResponseDto> {
		return this.updateAndSerialize(dto, id);
	}

	async toggleVisibility(id: string): Promise<ProtectedMenuItemResponseDto> {
		const menuItem = await this.prismaService.menuItem.findUniqueOrThrow({
			select: { isVisible: true, publishedAt: true },
			where: { id },
		});

		const data = {
			isVisible: !menuItem.isVisible,
			publishedAt: !menuItem.publishedAt ? new Date() : undefined,
		} satisfies Prisma.MenuItemUpdateInput;

		return this.updateAndSerialize(data, id);
	}

	async applyDiscount(
		dto: ApplyDiscountDto,
		id: string,
	): Promise<ProtectedMenuItemResponseDto> {
		if (dto.until && dto.until.getTime() <= dto.from.getTime() + 600000) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		return this.updateAndSerialize(
			{
				discountFrom: dto.from,
				discountRate: dto.rate,
				discountUntil: dto.until,
			},
			id,
		);
	}

	async archive(id: string): Promise<ProtectedMenuItemResponseDto> {
		const { isArchived, isPublished } = await this.getMenuItemStatus(id);

		if (isArchived || !isPublished) {
			this.logger.warn(`Menu Item isn't published and unarchived | ID: ${id}`);
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		return await this.prismaService.$transaction(async (tx) => {
			await tx.cartItem.deleteMany({ where: { menuItemId: id } });
			await tx.subscriptionItem.deleteMany({ where: { menuItemId: id } });

			const menuItem = await tx.menuItem.update({
				data: { archivedAt: new Date(), inStock: 0, isVisible: false },
				include,
				where: { id },
			});

			return serializeProtectedMenuItem(menuItem);
		});
	}

	async delete(id: string): Promise<void> {
		const timesOrdered = await this.prismaService.orderedItem.count({
			where: { menuItemId: id },
		});

		if (timesOrdered > 0) {
			this.logger.warn(`Menu Item has been ordered once already | ID: ${id}`);
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		await this.prismaService.menuItem.delete({ where: { id } });
	}

	async adjustStock(
		isCanceled: boolean,
		orderedItems: AdjustMenuItemStockDto[],
		tx: Prisma.TransactionClient,
	): Promise<void> {
		for (const { menuItemId: id, quantity: qt } of orderedItems) {
			await tx.menuItem.update({
				data: { inStock: isCanceled ? { increment: qt } : { decrement: qt } },
				where: { ...(isCanceled ? {} : { inStock: { gte: qt } }), id },
			});
		}
	}

	private async getMenuItemStatus(id: string) {
		const menuItem = await this.prismaService.menuItem.findUniqueOrThrow({
			select: { archivedAt: true, publishedAt: true },
			where: { id },
		});

		const { archivedAt, publishedAt } = menuItem;
		return { isArchived: !!archivedAt, isPublished: !!publishedAt };
	}

	private async updateAndSerialize(
		data: Prisma.MenuItemUpdateInput,
		id: string,
	): Promise<ProtectedMenuItemResponseDto> {
		const { isArchived } = await this.getMenuItemStatus(id);

		if (isArchived) {
			this.logger.warn(`Menu Item isn't unarchived | ID: ${id}`);
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		const menuItem = await this.prismaService.menuItem.update({
			data,
			include,
			where: { id },
		});

		return serializeProtectedMenuItem(menuItem);
	}
}
