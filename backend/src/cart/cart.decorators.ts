import { ApiCreateResource } from 'src/common/decorators/swagger.decorators.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { CartResponseDto } from './dto/cart-response.dto.js';
import { applyDecorators } from '@nestjs/common';
import { ApiNotFoundResponse } from '@nestjs/swagger';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';

export const ApiCreateCartResource = () => {
	return applyDecorators(
		ApiCreateResource({
			description: `must be a ${ROLES.CUSTOMER.toUpperCase()}`,
			type: CartResponseDto,
		}),
		ApiNotFoundResponse({ description: ERROR_MESSAGES.NOT_FOUND }),
	);
};
