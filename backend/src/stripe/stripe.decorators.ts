import { applyDecorators, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiConflictResponse } from '@nestjs/swagger';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants';
import { ApiNotFoundAndOk } from 'src/common/decorators/swagger.decorators';

export const ApiHandleWebhookResource = () => {
	return applyDecorators(
		ApiConflictResponse({ description: ERROR_MESSAGES.CONFLICT_STATE }),
		ApiNotFoundAndOk({ description: 'Webhook event received' }),
		HttpCode(HttpStatus.OK),
	);
};
