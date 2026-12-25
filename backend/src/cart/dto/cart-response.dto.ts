import { ApiProperty, ApiResponseProperty } from '@nestjs/swagger';
import { MenuCategoryResponseDto } from 'src/menu-categories/dto/menu-category-response.dto.js';

export class CartItemResponseDto {
	categories: MenuCategoryResponseDto[];

	@ApiResponseProperty({ format: 'uuid' })
	id: string;

	@ApiResponseProperty({ format: 'uri' })
	image: string;

	@ApiProperty({ maximum: 999, minimum: 0, type: 'integer' })
	inStock: number;

	@ApiResponseProperty({ format: 'uuid' })
	menuItemId: string;

	@ApiResponseProperty({ type: 'string' })
	name: string;

	@ApiResponseProperty({ type: 'string' })
	price: string;

	@ApiProperty({ maximum: 999, minimum: 1, type: 'integer' })
	quantity: number;
}

export class CartResponseDto {
	cartItems: CartItemResponseDto[];

	@ApiProperty({ minimum: 0, type: 'integer' })
	hiddenItemsCount: number;
}
