import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import { StripeService } from 'src/stripe/stripe.service.js';
import { include, serializeOrder } from '../orders.utils.js';
import { PaymentMethod, PaymentStatus } from 'prisma/generated/enums.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { ENV } from 'src/config/env.js';
import { OrderResponseDto } from '../dto/order-response.dto.js';
import { ResendService } from 'src/resend/resend.service.js';

@Injectable()
export class PaymentService {
	private readonly logger = createLogger(PaymentService.name);

	constructor(
		private readonly prismaService: PrismaService,
		private readonly resendService: ResendService,
		private readonly stripeService: StripeService,
	) {}

	async checkout(id: string, isCustomer: boolean): Promise<OrderResponseDto> {
		const { line_items, order } = await this.resolveOrder(id);
		const { checkoutId, checkoutUrl } = order;

		return this.prismaService.$transaction(async (tx) => {
			if (checkoutId && checkoutUrl) {
				const session = await this.stripeService.sessions.retrieve(checkoutId);

				if (session.status === 'complete') {
					const paymentMethod = PaymentMethod.ONLINE;
					const paymentStatus = PaymentStatus.PAID;

					await tx.order.update({
						data: { checkoutUrl: null, paymentMethod, paymentStatus },
						where: { id },
					});

					this.throwAlreadyPaid(id);
				} else if (session.status === 'open') {
					return serializeOrder(isCustomer, order);
				}
			}

			const session = await this.stripeService.sessions.create({
				cancel_url: ENV.STRIPE_REDIRECT_URL,
				client_reference_id: id,
				customer_creation: 'if_required',
				line_items,
				mode: 'payment',
				submit_type: 'pay',
				success_url: ENV.STRIPE_REDIRECT_URL,
			});

			const updatedOrder = await tx.order.update({
				data: { checkoutId: session.id, checkoutUrl: session.url },
				include,
				where: { id },
			});

			return serializeOrder(isCustomer, updatedOrder);
		});
	}

	async payWithCash(id: string): Promise<OrderResponseDto> {
		const order = await this.prismaService.order.findUniqueOrThrow({
			select: { checkoutId: true, paymentStatus: true },
			where: { id },
		});

		if (order.paymentStatus === PaymentStatus.PAID) {
			this.throwAlreadyPaid(id);
		}

		if (order.checkoutId) {
			await this.stripeService.sessions.expire(order.checkoutId);
		}

		const updatedOrder = await this.prismaService.order.update({
			data: {
				checkoutUrl: null,
				paymentMethod: PaymentMethod.CASH,
				paymentStatus: PaymentStatus.PAID,
			},
			include,
			where: { id },
		});

		// await this.resendService.emails.send({});
		return serializeOrder(false, updatedOrder);
	}

	private throwAlreadyPaid(id: string): void {
		this.logger.warn(`Order is already paid | ID: ${id}`);
		throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
	}

	private async resolveOrder(id: string) {
		const order = await this.prismaService.order.findUniqueOrThrow({
			include: {
				orderedItems: {
					include: { menuItem: { select: { name: true } } },
					omit: { orderId: true },
				},
				refunds: { omit: { orderId: true } },
				review: { omit: { customerId: true, menuItemId: true, orderId: true } },
			},
			where: { id },
		});

		if (order.paymentStatus === PaymentStatus.PAID) {
			this.throwAlreadyPaid(id);
		}

		if (order.amount.toNumber() < 100) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const line_items = order.orderedItems.map((item) => ({
			price_data: {
				currency: 'bdt',
				product_data: { name: item.menuItem.name },
				unit_amount: item.price.times(100).toNumber(),
			},
			quantity: item.quantity,
		}));

		const { orderedItems: items, ...rest } = order;
		const orderedItems = items.map(({ menuItem, ...item }) => item);
		return { line_items, order: { ...rest, orderedItems } };
	}
}
