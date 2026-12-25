import { ApiProperty, ApiResponseProperty } from '@nestjs/swagger';
import {
	OrderStatus,
	OrderType,
	PaymentMethod,
	PaymentStatus,
} from 'prisma/generated/enums.js';
import { REGEX_VERIFICATION_CODE } from 'src/common/constants/regex.constants.js';
import { LocationResponseDto } from 'src/common/dto/location-response.dto.js';
import { OrderRefundResponseDto } from 'src/refunds/dto/refund-response.dto.js';
import { OrderReviewResponseDto } from 'src/reviews/dto/review-response.dto.js';

export class OrderedItemResponseDto {
	@ApiResponseProperty({ format: 'uuid' })
	id: string;

	@ApiResponseProperty({ format: 'uuid' })
	menuItemId: string;

	@ApiResponseProperty({ type: 'string' })
	price: string;

	@ApiProperty({ maximum: 999, minimum: 1, type: 'integer' })
	quantity: number;
}

export class OrderResponseDto {
	@ApiResponseProperty({ type: 'string' })
	amount: string;

	@ApiProperty({ nullable: true, type: 'string' })
	checkoutId: string | null;

	@ApiProperty({ format: 'uri', nullable: true, type: 'string' })
	checkoutUrl: string | null;

	@ApiResponseProperty({ format: 'date-time' })
	createdAt: Date;

	@ApiProperty({ nullable: true, type: 'string' })
	customerId: string | null;

	@ApiResponseProperty({ format: 'uuid' })
	id: string;

	@ApiProperty({ nullable: true, type: LocationResponseDto })
	location: LocationResponseDto | null;

	orderedItems: OrderedItemResponseDto[];

	@ApiResponseProperty({ enum: Object.values(OrderStatus) })
	orderStatus: OrderStatus;

	@ApiResponseProperty({ enum: Object.values(OrderType) })
	orderType: OrderType;

	@ApiProperty({ enum: Object.values(PaymentMethod), nullable: true })
	paymentMethod: PaymentMethod | null;

	@ApiResponseProperty({ enum: Object.values(PaymentStatus) })
	paymentStatus: PaymentStatus;

	refunds: OrderRefundResponseDto[];

	@ApiProperty({ nullable: true, type: OrderReviewResponseDto })
	review: OrderReviewResponseDto | null;

	@ApiProperty({ nullable: true, type: 'string' })
	riderId: string | null;

	@ApiProperty({ format: 'uuid', nullable: true })
	subscriptionId: string | null;

	@ApiResponseProperty({ format: 'date-time' })
	updatedAt: Date;

	@ApiProperty({
		nullable: true,
		pattern: REGEX_VERIFICATION_CODE,
		type: 'string',
	})
	verificationCode: string | null;
}
