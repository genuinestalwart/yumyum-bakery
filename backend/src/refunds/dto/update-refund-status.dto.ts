import { IsIn } from 'class-validator';
import { RefundStatus } from 'prisma/generated/enums.js';
const allowedStatuses = [RefundStatus.FAILED, RefundStatus.SUCCEEDED] as const;
type AllowedOrderStatus = (typeof allowedStatuses)[number];

export class UpdateRefundStatusDto {
	@IsIn(allowedStatuses)
	status: AllowedOrderStatus;
}
