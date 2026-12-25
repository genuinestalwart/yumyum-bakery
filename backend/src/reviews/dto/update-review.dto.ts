import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateReviewDto } from './create-review.dto.js';

export class UpdateReviewDto extends PartialType(
	OmitType(CreateReviewDto, ['menuItemId', 'orderId'] as const),
) {}
