import {
	Controller,
	Post,
	Headers,
	BadRequestException,
	RawBody,
} from '@nestjs/common';
import { StripeService } from './stripe.service';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants';
import { ApiHandleWebhookResource } from './stripe.decorators';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiGlobalErrors } from 'src/common/decorators/swagger.decorators';

@ApiGlobalErrors()
@ApiTags('Stripe')
@Controller('stripe')
export class StripeController {
	constructor(private readonly stripeService: StripeService) {}

	@ApiHandleWebhookResource()
	@ApiOperation({ summary: 'Stripe webhook to receive event notifications' })
	@Post('webhook')
	async handleWebhook(
		@RawBody() rawBody?: Buffer,
		@Headers('stripe-signature') signature?: string,
	): Promise<void> {
		if (!rawBody || !signature) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		return this.stripeService.handleWebhook(rawBody, signature);
	}
}
