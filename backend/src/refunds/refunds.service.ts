import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
} from '@nestjs/common';
import { CreateRefundDto } from './dto/create-refund.dto.js';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { StripeService } from 'src/stripe/stripe.service.js';
import {
	PaymentMethod,
	PaymentStatus,
	RefundStatus,
} from 'prisma/generated/enums.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { Prisma } from 'prisma/generated/client.js';
import { serializeRefund } from './refunds.utils.js';
import { FindProtectedManyRefundsDto } from './dto/find-protected-many-refunds.dto.js';
import { SORT_BY } from './refunds.types.js';
import { getSortOrder } from 'src/common/utils/sort-order.util.js';
import { RefundResponseDto } from './dto/refund-response.dto.js';
import { UpdateRefundStatusDto } from './dto/update-refund-status.dto.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import { ResendService } from 'src/resend/resend.service.js';

@Injectable()
export class RefundsService {
	private readonly logger = createLogger(RefundsService.name);

	constructor(
		private readonly prismaService: PrismaService,
		private readonly resendService: ResendService,
		private readonly stripeService: StripeService,
	) {}

	async create(dto: CreateRefundDto): Promise<RefundResponseDto> {
		const order = await this.prismaService.order.findUniqueOrThrow({
			select: {
				amount: true,
				checkoutId: true,
				createdAt: true,
				paymentMethod: true,
				paymentStatus: true,
				refunds: { select: { amount: true, status: true } },
			},
			where: { id: dto.orderId },
		});

		if (order.paymentStatus === PaymentStatus.UNPAID) {
			this.logger.log(`Unpaid order can't be refunded | ID: ${dto.orderId}`);
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		if (new Date().getTime() - order.createdAt.getTime() >= 345600000) {
			throw new ForbiddenException(ERROR_MESSAGES.FORBIDDEN);
		}

		const refundedAmount = order.refunds
			.filter((refund) => refund.status !== RefundStatus.FAILED)
			.reduce((sum, { amount }) => sum.plus(amount), new Prisma.Decimal(0))
			.toNumber();

		if (Number(dto.amount) > order.amount.toNumber() - refundedAmount) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const referenceId = await this.resolveReferenceId(
			dto.amount,
			order.checkoutId,
			order.paymentMethod!,
		);

		const amount = new Prisma.Decimal(dto.amount);

		const refund = await this.prismaService.refund.create({
			data: { amount, orderId: dto.orderId, reason: dto.reason, referenceId },
		});

		return serializeRefund(refund);
	}

	async findProtectedMany(
		dto: FindProtectedManyRefundsDto,
	): Promise<RefundResponseDto[]> {
		const defaultSortBy = dto.sortBy ? SORT_BY[dto.sortBy] : SORT_BY.CREATED_AT;
		const max = dto.maxAmount ?? undefined;
		const min = dto.minAmount ?? undefined;
		const from = dto.fromCreatedAt ?? undefined;
		const to = dto.toCreatedAt ?? undefined;

		const refunds = await this.prismaService.refund.findMany({
			orderBy: { [defaultSortBy]: getSortOrder(dto.sortOrder) },
			skip: dto.page ? (dto.page - 1) * (dto.limit ?? 20) : 0,
			take: dto.limit ?? 20,
			where: {
				amount: max || min ? { gte: min, lte: max } : undefined,
				createdAt: from || to ? { gte: from, lte: to } : undefined,
				status: dto.statuses ? { in: dto.statuses } : undefined,
			},
		});

		return refunds.map((refund) => serializeRefund(refund));
	}

	async findProtectedOne(id: string): Promise<RefundResponseDto> {
		const refund = await this.prismaService.refund.findUniqueOrThrow({
			where: { id },
		});

		return serializeRefund(refund);
	}

	async updateStatus(
		dto: UpdateRefundStatusDto,
		id: string,
	): Promise<RefundResponseDto> {
		const { order } = await this.prismaService.refund.findUniqueOrThrow({
			select: { order: { select: { paymentMethod: true } } },
			where: { id },
		});

		if (order.paymentMethod !== PaymentMethod.CASH) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const refund = await this.prismaService.refund.update({
			data: { status: dto.status },
			where: { id },
		});

		if (dto.status === RefundStatus.SUCCEEDED) {
			// await this.resendService.emails.send({});
		}

		return serializeRefund(refund);
	}

	private async resolveReferenceId(
		amount: string,
		id: string | null,
		paymentMethod: PaymentMethod,
	): Promise<string | null> {
		if (paymentMethod === PaymentMethod.CASH) {
			return null;
		}

		const { payment_intent } = await this.stripeService.sessions.retrieve(id!);

		const reference = await this.stripeService.refunds.create({
			amount: Number(amount.replace('.', '')),
			currency: 'bdt',
			payment_intent: payment_intent!.toString(),
			reason: 'requested_by_customer',
		});

		return reference.id;
	}
}
