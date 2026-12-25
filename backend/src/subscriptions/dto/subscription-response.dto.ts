import { ApiProperty, ApiResponseProperty, OmitType } from '@nestjs/swagger';
import { ScheduleDay, ScheduleSlot } from 'prisma/generated/enums.js';
import { LocationResponseDto } from 'src/common/dto/location-response.dto.js';
import { OrderedItemResponseDto } from 'src/orders/dto/order-response.dto.js';

export class SubscriptionItemResponseDto extends OmitType(
	OrderedItemResponseDto,
	['price'] as const,
) {}

export class SubscriptionResponseDto {
	@ApiResponseProperty({ format: 'date-time' })
	createdAt: Date;

	@ApiResponseProperty({ type: 'string' })
	customerId: string;

	@ApiResponseProperty({ enum: Object.values(ScheduleDay), type: 'array' })
	days: ScheduleDay[];

	@ApiProperty({ minimum: 0, type: 'integer' })
	hiddenItemsCount: number;

	@ApiResponseProperty({ format: 'uuid' })
	id: string;

	@ApiResponseProperty({ type: 'boolean' })
	isActive: boolean;

	@ApiResponseProperty({ type: 'boolean' })
	isApproved: boolean;

	location: LocationResponseDto;

	@ApiResponseProperty({ enum: Object.values(ScheduleSlot), type: 'array' })
	slots: ScheduleSlot[];

	subscriptionItems: SubscriptionItemResponseDto[];

	@ApiResponseProperty({ format: 'date-time' })
	updatedAt: Date;
}
