import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { ENV } from 'src/config/env';

@Injectable()
export class StripeService {
	constructor() {
		this.stripe = new Stripe(ENV.STRIPE_SECRET_KEY, { typescript: true });
	}

	private readonly stripe: Stripe;

	get sessions() {
		return this.stripe.checkout.sessions;
	}

	get events() {
		return this.stripe.v2.core.events;
	}

	getEventId(payload: Buffer, header: string): string {
		const { id } = this.stripe.parseEventNotification(
			payload,
			header,
			ENV.STRIPE_WEBHOOK_SECRET,
		);

		return id;
	}
}
