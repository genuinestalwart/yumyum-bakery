import { BadRequestException, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { ENV } from 'src/config/env.js';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import {
	PaymentMethod,
	PaymentStatus,
	RefundStatus,
} from 'prisma/generated/enums.js';
import { ResendService } from 'src/resend/resend.service.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';

@Injectable()
export class StripeService {
	private readonly stripe: Stripe;
	private readonly logger = createLogger(StripeService.name);

	constructor(
		private readonly prismaService: PrismaService,
		private readonly resendService: ResendService,
	) {
		this.stripe = new Stripe(ENV.STRIPE_SECRET_KEY, { typescript: true });
	}

	get events() {
		return this.stripe.v2.core.events;
	}

	get refunds() {
		return this.stripe.refunds;
	}

	get sessions() {
		return this.stripe.checkout.sessions;
	}

	async handleWebhook(payload?: Buffer, header?: string): Promise<void> {
		if (!payload || !header) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const secret = ENV.STRIPE_WEBHOOK_SECRET;
		const { id } = this.stripe.parseEventNotification(payload, header, secret);
		const event = await this.stripe.v2.core.events.retrieve(id);

		if (
			event.type === 'v1.checkout.session.completed' ||
			event.type === 'v1.checkout.session.expired'
		) {
			const sessionId = event.related_object.id;
			const session = await this.stripe.checkout.sessions.retrieve(sessionId);
			const { client_reference_id, status } = session;

			if (client_reference_id && status) {
				const order = await this.prismaService.order.findUniqueOrThrow({
					select: { id: true, paymentStatus: true },
					where: { id: client_reference_id },
				});

				const isUnpaid = order.paymentStatus === PaymentStatus.UNPAID;

				if (isUnpaid && status === 'complete') {
					const paymentMethod = PaymentMethod.ONLINE;
					const paymentStatus = PaymentStatus.PAID;

					await this.prismaService.order.update({
						data: { checkoutUrl: null, paymentMethod, paymentStatus },
						where: { id: client_reference_id },
					});

					// await this.resendService.emails.send({});
					this.logger.log(`Order marked as paid online | ID: ${order.id}`);
				} else if (isUnpaid && status === 'expired') {
					await this.prismaService.order.update({
						data: { checkoutId: null, checkoutUrl: null },
						where: { id: client_reference_id },
					});
				}
			}
		}

		if (
			event.type === 'v1.refund.failed' ||
			event.type === 'v1.refund.updated'
		) {
			const refundId = event.related_object.id;
			const { status } = await this.stripe.refunds.retrieve(refundId);

			if (status === 'succeeded') {
				await this.prismaService.refund.update({
					data: { status: RefundStatus.SUCCEEDED },
					where: { referenceId: refundId },
				});

				// await this.resendService.emails.send({});
			} else if (status === 'failed' || status === 'canceled') {
				await this.prismaService.refund.update({
					data: { status: RefundStatus.FAILED },
					where: { referenceId: refundId },
				});
			}
		}
	}
}
