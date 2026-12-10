import {
	BadRequestException,
	ConflictException,
	Injectable,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createLogger } from 'src/common/utils/logger.util';
import { StripeService } from 'src/stripe/stripe.service';
import { include, serializeOrder } from '../orders.utils';
import { PaymentMethod, PaymentStatus } from 'prisma/generated/enums';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants';
import { ENV } from 'src/config/env';
import { OrderResponseDto } from '../dto/order-response.dto';

@Injectable()
export class PaymentService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly stripeService: StripeService,
	) {}

	private readonly logger = createLogger(PaymentService.name);

	async checkout(id: string, isCustomer: boolean): Promise<OrderResponseDto> {
		const { line_items, order } = await this.resolveOrder(id);
		const { checkoutId, checkoutUrl } = order;

		if (checkoutId && checkoutUrl) {
			const session = await this.stripeService.sessions.retrieve(checkoutId);

			if (session.status === 'complete') {
				await this.markAsPaidOnline(id);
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

		const updatedOrder = await this.prismaService.order.update({
			data: { checkoutId: session.id, checkoutUrl: session.url },
			include,
			where: { id },
		});

		return serializeOrder(isCustomer, updatedOrder);
	}

	async handleWebhook(rawBody: Buffer, signature: string): Promise<void> {
		const eventId = this.stripeService.getEventId(rawBody, signature);
		const event = await this.stripeService.events.retrieve(eventId);

		if (
			event.type === 'v1.checkout.session.completed' ||
			event.type === 'v1.checkout.session.expired'
		) {
			const sessionId = event.related_object.id;
			const session = await this.stripeService.sessions.retrieve(sessionId);
			const { client_reference_id: id, status } = session;

			if (id && status) {
				const order = await this.prismaService.order.findUniqueOrThrow({
					select: { id: true, paymentStatus: true },
					where: { id },
				});

				const isUnpaid = order.paymentStatus === PaymentStatus.UNPAID;

				if (isUnpaid && status === 'complete') {
					await this.markAsPaidOnline(id);
					this.logger.log(`Order marked as paid online | ID: ${order.id}`);
				} else if (isUnpaid && status === 'expired') {
					await this.prismaService.order.update({
						data: { checkoutId: null, checkoutUrl: null },
						where: { id },
					});
				}
			}
		}
	}

	async markAsPaid(id: string): Promise<OrderResponseDto> {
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

		return serializeOrder(false, updatedOrder);
	}

	private async markAsPaidOnline(id: string): Promise<void> {
		await this.prismaService.order.update({
			data: {
				checkoutUrl: null,
				paymentMethod: PaymentMethod.ONLINE,
				paymentStatus: PaymentStatus.PAID,
			},
			where: { id },
		});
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
				unit_amount: item.price.mul(100).toNumber(),
			},
			quantity: item.quantity,
		}));

		const { orderedItems: items, ...rest } = order;
		const orderedItems = items.map(({ menuItem, ...item }) => item);
		return { line_items, order: { ...rest, orderedItems } };
	}
}
