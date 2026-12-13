import { Prisma } from 'prisma/generated/client';
import { RefundResponseDto } from './dto/refund-response.dto';

export const serializeRefund = (
	refund: Prisma.RefundGetPayload<{}>,
): RefundResponseDto => {
	const { amount, ...rest } = refund;
	return { ...rest, amount: amount.toFixed(2) };
};
