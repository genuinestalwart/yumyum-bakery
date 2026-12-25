import { ApiCreateResource } from 'src/common/decorators/swagger.decorators.js';
import { ReviewResponseDto } from './dto/review-response.dto.js';
import { ROLES } from 'src/common/types/roles.types.js';

export const ApiCreateReviewResource = () =>
	ApiCreateResource({
		description: `must be a ${ROLES.CUSTOMER.toUpperCase()}`,
		type: ReviewResponseDto,
	});
