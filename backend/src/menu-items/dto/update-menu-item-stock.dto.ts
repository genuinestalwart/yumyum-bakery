import { IsInt, Max, Min } from 'class-validator';
import { OrderedItemDto } from 'src/orders/dto/create-order.dto.js';
export class AdjustMenuItemStockDto extends OrderedItemDto {}

export class UpdateMenuItemStockDto {
	@IsInt()
	@Max(999)
	@Min(0)
	inStock: number;
}
