import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { CreateCartItemDto } from './dto/create-cart-item.dto.js';
import { CartResponseDto } from './dto/cart-response.dto.js';
import { include, serializeProtectedCart } from './cart.utils.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';

@Injectable()
export class CartService {
	constructor(private readonly prismaService: PrismaService) {}

	async create(
		customerId: string,
		dto: CreateCartItemDto,
	): Promise<CartResponseDto> {
		const { menuItemId } = dto;

		const { inStock } = await this.prismaService.menuItem.findUniqueOrThrow({
			select: { inStock: true },
			where: { archivedAt: null, id: menuItemId, isVisible: true },
		});

		if (inStock === 0) {
			throw new BadRequestException('Stock is empty');
		}

		await this.prismaService.cartItem.upsert({
			create: { customerId, menuItemId },
			include,
			update: { quantity: { increment: 1 } },
			where: { customerId_menuItemId: { customerId, menuItemId } },
		});

		const cartItems = await this.prismaService.cartItem.findMany({
			include,
			where: { customerId },
		});

		return serializeProtectedCart(cartItems);
	}

	async findProtectedMany(customerId: string): Promise<CartResponseDto> {
		const cartItems = await this.prismaService.cartItem.findMany({
			include,
			where: { customerId },
		});

		return serializeProtectedCart(cartItems);
	}

	async update(
		customerId: string,
		dto: UpdateCartItemDto,
		id: string,
	): Promise<CartResponseDto> {
		const { menuItem } = await this.prismaService.cartItem.findUniqueOrThrow({
			select: {
				menuItem: {
					select: { archivedAt: true, inStock: true, isVisible: true },
				},
			},
			where: { customerId, id },
		});

		if (menuItem.archivedAt !== null || !menuItem.isVisible) {
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		if (dto.quantity > menuItem.inStock) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		if (dto.quantity < 1) {
			await this.prismaService.cartItem.delete({ where: { customerId, id } });
		} else {
			await this.prismaService.cartItem.update({
				data: { quantity: dto.quantity },
				include,
				where: { customerId, id },
			});
		}

		const cartItems = await this.prismaService.cartItem.findMany({
			include,
			where: { customerId },
		});

		return serializeProtectedCart(cartItems);
	}

	async purge(customerId: string): Promise<void> {
		await this.prismaService.cartItem.deleteMany({ where: { customerId } });
	}

	async prune(customerId: string): Promise<void> {
		await this.prismaService.cartItem.deleteMany({
			where: { customerId, menuItem: { isVisible: false } },
		});
	}

	async delete(customerId: string, id: string): Promise<void> {
		await this.prismaService.cartItem.delete({
			where: {
				customerId,
				id,
				menuItem: { archivedAt: null, isVisible: true },
			},
		});
	}
}
