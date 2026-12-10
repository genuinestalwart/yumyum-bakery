import { ApiProperty, ApiResponseProperty, OmitType } from '@nestjs/swagger';

export class ReviewResponseDto {
	@ApiProperty({ nullable: true, type: 'string' })
	comment: string | null;

	@ApiResponseProperty({ format: 'date-time' })
	createdAt: Date;

	@ApiResponseProperty({ type: 'string' })
	customerId: string;

	@ApiResponseProperty({ format: 'uuid' })
	id: string;

	@ApiProperty({ nullable: true, type: 'string' })
	menuItemId: string | null;

	@ApiProperty({ nullable: true, type: 'string' })
	orderId: string | null;

	@ApiProperty({ maximum: 5, minimum: 1, type: 'integer' })
	rating: number;

	@ApiResponseProperty({ format: 'date-time' })
	updatedAt: Date;
}

export class ReviewOfCustomerResponseDto extends OmitType(ReviewResponseDto, [
	'customerId',
] as const) {}

export class MenuItemReviewResponseDto extends OmitType(ReviewResponseDto, [
	'menuItemId',
] as const) {}

export class OrderReviewResponseDto extends OmitType(ReviewResponseDto, [
	'customerId',
	'menuItemId',
	'orderId',
] as const) {}
