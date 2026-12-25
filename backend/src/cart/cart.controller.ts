import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	ParseUUIDPipe,
} from '@nestjs/common';
import { CartService } from './cart.service.js';
import { CreateCartItemDto } from './dto/create-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';
import {
	ApiPurgeResource,
	ApiDeleteResource,
	ApiGlobalErrors,
	ApiProtectedManyResource,
	ApiUpdateAndConflict,
} from 'src/common/decorators/swagger.decorators.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Requester } from 'src/common/decorators/requester.decorator.js';
import { ROLES, type RequestedBy } from 'src/common/types/roles.types.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';
import { CartResponseDto } from './dto/cart-response.dto.js';
import { ApiCreateCartResource } from './cart.decorators.js';

@ApiGlobalErrors()
@ApiTags('Cart')
@Controller('cart')
@RequireRoles(ROLES.CUSTOMER)
export class CartController {
	constructor(private readonly cartService: CartService) {}

	@ApiCreateCartResource()
	@ApiOperation({ summary: 'Create a new cart item' })
	@Post()
	async create(
		@Body() body: CreateCartItemDto,
		@Requester() requester: RequestedBy,
	): Promise<CartResponseDto> {
		return this.cartService.create(requester.id, body);
	}

	@ApiProtectedManyResource({ type: CartResponseDto })
	@ApiOperation({ summary: 'Find many protected cart items' })
	@Get()
	async findProtectedMany(
		@Requester() requester: RequestedBy,
	): Promise<CartResponseDto> {
		return this.cartService.findProtectedMany(requester.id);
	}

	@ApiOperation({ summary: 'Update a cart item' })
	@ApiUpdateAndConflict({ type: CartResponseDto })
	@Patch(':id')
	async update(
		@Body() body: UpdateCartItemDto,
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<CartResponseDto> {
		return this.cartService.update(requester.id, body, id);
	}

	@ApiPurgeResource()
	@ApiOperation({ summary: 'Purge all cart items' })
	@Delete()
	async purge(@Requester() requester: RequestedBy): Promise<void> {
		await this.cartService.purge(requester.id);
	}

	@ApiPurgeResource()
	@ApiOperation({ summary: 'Prune hidden cart items' })
	@Delete('prune')
	async prune(@Requester() requester: RequestedBy): Promise<void> {
		await this.cartService.prune(requester.id);
	}

	@ApiDeleteResource()
	@ApiOperation({ summary: 'Delete a cart item' })
	@Delete(':id')
	async delete(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<void> {
		await this.cartService.delete(requester.id, id);
	}
}
