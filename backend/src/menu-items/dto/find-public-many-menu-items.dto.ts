import { Type } from 'class-transformer';
import {
	IsIn,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	Matches,
	Max,
	Min,
} from 'class-validator';
import { ToTrimmedUpperCase } from 'src/common/decorators/transform.decorators.js';
import { SORT_ORDER, type SortOrder } from 'src/common/types/sorting.types.js';
import { SORT_BY, type SortBy } from '../menu-items.types.js';
import { FindManyMenuItemsDto } from './find-many-menu-items.dto.js';
import {
	REGEX_MAX_PRICE,
	REGEX_MIN_PRICE,
} from 'src/common/constants/regex.constants.js';

export class FindPublicManyMenuItemsDto extends FindManyMenuItemsDto {
	@Type(() => Number)
	@IsOptional()
	@IsInt()
	@Max(1440)
	@Min(10)
	maxPrepTime?: number;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@Matches(REGEX_MAX_PRICE)
	maxPrice?: string;

	@Type(() => Number)
	@IsOptional()
	@IsInt()
	@Max(1435)
	@Min(5)
	minPrepTime?: number;

	@IsOptional()
	@IsString()
	@IsNotEmpty()
	@Matches(REGEX_MIN_PRICE)
	minPrice?: string;

	@ToTrimmedUpperCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_BY))
	sortBy?: SortBy;

	@ToTrimmedUpperCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_ORDER))
	sortOrder?: SortOrder;
}
