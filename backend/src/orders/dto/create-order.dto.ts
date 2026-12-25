import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	IsArray,
	IsEnum,
	IsInt,
	IsOptional,
	IsUUID,
	Max,
	Min,
	ValidateNested,
} from 'class-validator';
import { OrderType } from 'prisma/generated/enums.js';
import { ToTrimmedUpperCase } from 'src/common/decorators/transform.decorators.js';
import { LocationDto } from 'src/common/dto/location.dto.js';

export class OrderedItemDto {
	@IsUUID()
	menuItemId: string;

	@IsInt()
	@Max(999)
	@Min(1)
	quantity: number;
}

export class CreateOrderDto {
	location?: LocationDto;

	@IsOptional()
	@IsArray()
	@ArrayNotEmpty()
	@Type(() => OrderedItemDto)
	@ValidateNested({ each: true })
	orderedItems?: OrderedItemDto[];

	@ToTrimmedUpperCase()
	@IsEnum(OrderType)
	orderType: OrderType;

	@IsOptional()
	@IsUUID()
	subscriptionId?: string;
}
