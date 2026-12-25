import { ApiProperty, ApiResponseProperty, OmitType } from '@nestjs/swagger';
import { RefundStatus } from 'prisma/generated/enums.js';

export class RefundResponseDto {
	@ApiResponseProperty({ type: 'string' })
	amount: string;

	@ApiResponseProperty({ format: 'date-time' })
	createdAt: Date;

	@ApiResponseProperty({ format: 'uuid' })
	id: string;

	@ApiResponseProperty({ type: 'string' })
	reason: string;

	@ApiProperty({ nullable: true, type: 'string' })
	referenceId: string | null;

	@ApiResponseProperty({ enum: Object.values(RefundStatus) })
	status: RefundStatus;

	@ApiResponseProperty({ format: 'uuid' })
	orderId: string;
}

export class OrderRefundResponseDto extends OmitType(RefundResponseDto, [
	'orderId',
] as const) {}
