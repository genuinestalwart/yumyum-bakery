import { applyDecorators } from '@nestjs/common';
import { ApiConflictResponse } from '@nestjs/swagger';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants';
import { ApiCreateResource } from 'src/common/decorators/swagger.decorators';
import { RefundResponseDto } from './dto/refund-response.dto';

export const ApiCreateRefundResource = () => {
	return applyDecorators(
		ApiConflictResponse({ description: ERROR_MESSAGES.CONFLICT_STATE }),
		ApiCreateResource({ type: RefundResponseDto }),
	);
};
