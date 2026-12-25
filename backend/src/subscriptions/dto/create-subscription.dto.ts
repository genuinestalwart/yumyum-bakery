import { ScheduleDay, ScheduleSlot } from 'prisma/generated/enums.js';
import { OrderedItemDto } from 'src/orders/dto/create-order.dto.js';
import {
	ArrayNotEmpty,
	IsArray,
	IsEnum,
	ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LocationDto } from 'src/common/dto/location.dto.js';
export class SubscriptionItemDto extends OrderedItemDto {}

export class CreateSubscriptionDto {
	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(ScheduleDay, { each: true })
	days: ScheduleDay[];

	location: LocationDto;

	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(ScheduleSlot, { each: true })
	slots: ScheduleSlot[];

	@IsArray()
	@ArrayNotEmpty()
	@Type(() => SubscriptionItemDto)
	@ValidateNested({ each: true })
	subscriptionItems: SubscriptionItemDto[];
}
