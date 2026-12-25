import { applyDecorators } from '@nestjs/common';
import { SubscriptionResponseDto } from './dto/subscription-response.dto.js';
import {
	ApiCreateResource,
	ApiNotFoundAndOk,
} from 'src/common/decorators/swagger.decorators.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { ApiOkResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';

export const ApiCreateSubscriptionResource = () =>
	ApiCreateResource({
		description: `must be a ${ROLES.CUSTOMER.toUpperCase()}`,
		type: SubscriptionResponseDto,
	});

export const ApiFindProtectedManySubscriptionsResource = () => {
	return applyDecorators(
		ApiOkResponse({ type: [SubscriptionResponseDto] }),
		ApiUnauthorizedResponse({ description: ERROR_MESSAGES.UNAUTHORIZED }),
	);
};

export const ApiFindProtectedOneSubscriptionResource = () => {
	return applyDecorators(
		ApiNotFoundAndOk({ type: SubscriptionResponseDto }),
		ApiUnauthorizedResponse({ description: ERROR_MESSAGES.UNAUTHORIZED }),
	);
};
