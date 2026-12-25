import {
	type ArgumentsHost,
	Catch,
	type ExceptionFilter,
	HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { ErrorResponse } from '../types/errors.types.js';
import {
	ERROR_MESSAGES,
	FALLBACK_ERROR,
} from '../constants/errors.constants.js';
import { createLogger } from '../utils/logger.util.js';
import Stripe from 'stripe';

@Catch(Stripe.errors.StripeError)
export class StripeExceptionFilter implements ExceptionFilter {
	private readonly logger = createLogger(StripeExceptionFilter.name);

	catch(exception: Stripe.errors.StripeError, host: ArgumentsHost) {
		const BAD_REQUEST_ERROR = {
			error: 'Bad Request',
			message: ERROR_MESSAGES.BAD_REQUEST,
			statusCode: HttpStatus.BAD_REQUEST,
		} as const;

		const errorMapper: Record<string, ErrorResponse> = {
			StripeSignatureVerificationError: BAD_REQUEST_ERROR,
			StripeInvalidRequestError: BAD_REQUEST_ERROR,
		} as const;

		const stripeError = errorMapper[exception.type] ?? FALLBACK_ERROR;

		if (stripeError.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
			this.logger.error(`Stripe Error: ${exception.message}`, exception.stack);
		} else {
			this.logger.warn(`Stripe Error: ${exception.message}`, exception.stack);
		}

		const response = host.switchToHttp().getResponse<Response>();
		response.status(stripeError.statusCode).json(stripeError);
	}
}
