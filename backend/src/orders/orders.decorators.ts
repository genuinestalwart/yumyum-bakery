import { applyDecorators, HttpCode, HttpStatus } from '@nestjs/common';
import {
	ApiConflictResponse,
	ApiCreatedResponse,
	ApiOkResponse,
	ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants';
import { ApiNotFoundAndOk } from 'src/common/decorators/swagger.decorators';
import { OrderResponseDto } from './dto/order-response.dto';

export const ApiCreateOrderResource = () => {
	return applyDecorators(
		ApiCreatedResponse({ type: OrderResponseDto }),
		ApiUnauthorizedResponse({ description: ERROR_MESSAGES.UNAUTHORIZED }),
	);
};

export const ApiFindProtectedManyOrdersResource = () => {
	return applyDecorators(
		ApiOkResponse({ type: [OrderResponseDto] }),
		ApiUnauthorizedResponse({ description: ERROR_MESSAGES.UNAUTHORIZED }),
	);
};

export const ApiHandleStripeWebhookResource = () => {
	return applyDecorators(
		ApiConflictResponse({ description: ERROR_MESSAGES.CONFLICT_STATE }),
		ApiNotFoundAndOk({ description: 'Webhook event received' }),
		HttpCode(HttpStatus.OK),
	);
};

export const ApiFindProtectedOneOrderResource = () => {
	return applyDecorators(
		ApiNotFoundAndOk({ type: OrderResponseDto }),
		ApiUnauthorizedResponse({ description: ERROR_MESSAGES.UNAUTHORIZED }),
	);
};

export const ApiCheckoutResource = () => {
	return applyDecorators(
		ApiConflictResponse({ description: ERROR_MESSAGES.CONFLICT_STATE }),
		ApiFindProtectedOneOrderResource(),
	);
};
