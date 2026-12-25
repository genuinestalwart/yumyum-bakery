import { Controller, Post, Headers, RawBody } from '@nestjs/common';
import { StripeService } from './stripe.service.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
	ApiGlobalErrors,
	ApiPostActionResource,
} from 'src/common/decorators/swagger.decorators.js';

@ApiGlobalErrors()
@ApiTags('Stripe')
@Controller('stripe')
export class StripeController {
	constructor(private readonly stripeService: StripeService) {}

	@ApiPostActionResource({ description: 'Webhook event handled' })
	@ApiOperation({ summary: 'Stripe webhook to receive event notifications' })
	@Post('webhook')
	async handleWebhook(
		@RawBody() rawBody?: Buffer,
		@Headers('stripe-signature') signature?: string,
	): Promise<void> {
		await this.stripeService.handleWebhook(rawBody, signature);
	}
}
