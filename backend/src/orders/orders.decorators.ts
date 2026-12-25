import { applyDecorators } from '@nestjs/common';
import {
	ApiConflictResponse,
	ApiCreatedResponse,
	ApiOkResponse,
	ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { ApiNotFoundAndOk } from 'src/common/decorators/swagger.decorators.js';
import { OrderResponseDto } from './dto/order-response.dto.js';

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
