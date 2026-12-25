import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	IsArray,
	IsDate,
	IsEnum,
	IsIn,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	Matches,
	Max,
	Min,
} from 'class-validator';
import {
	QueryToArray,
	ToTrimmed,
	ToTrimmedUpperCase,
} from 'src/common/decorators/transform.decorators.js';
import { SORT_BY, type SortBy } from '../refunds.types.js';
import { SORT_ORDER, type SortOrder } from 'src/common/types/sorting.types.js';
import {
	REGEX_MAX_PRICE,
	REGEX_MIN_PRICE,
} from 'src/common/constants/regex.constants.js';
import { RefundStatus } from 'prisma/generated/enums.js';

export class FindProtectedManyRefundsDto {
	@IsOptional()
	@Type(() => Date)
	@IsDate()
	fromCreatedAt?: Date;

	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Max(100)
	@Min(20)
	limit?: number;

	@ToTrimmed()
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@Matches(REGEX_MAX_PRICE)
	maxAmount?: string;

	@ToTrimmed()
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@Matches(REGEX_MIN_PRICE)
	minAmount?: string;

	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	page?: number;

	@ToTrimmedUpperCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_BY))
	sortBy?: SortBy;

	@ToTrimmedUpperCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_ORDER))
	sortOrder?: SortOrder;

	@QueryToArray()
	@IsOptional()
	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(RefundStatus, { each: true })
	statuses?: RefundStatus[];

	@IsOptional()
	@Type(() => Date)
	@IsDate()
	toCreatedAt?: Date;
}
