import { Type } from 'class-transformer';
import {
	IsBoolean,
	IsIn,
	IsInt,
	IsOptional,
	IsString,
	Min,
} from 'class-validator';
import { ROLES, type Role } from 'src/common/types/roles.types.js';
import { SORT_ORDER, type SortOrder } from 'src/common/types/sorting.types.js';
import { SORT_BY, type SortBy } from '../users.types.js';
import {
	QueryToBoolean,
	ToTrimmed,
	ToTrimmedLowerCase,
	ToTrimmedUpperCase,
} from 'src/common/decorators/transform.decorators.js';

export class FindProtectedManyUsersDto {
	@QueryToBoolean()
	@IsOptional()
	@IsBoolean()
	isBlocked?: boolean;

	@Type(() => Number)
	@IsOptional()
	@IsInt()
	@Min(1)
	limit?: number;

	@Type(() => Number)
	@IsOptional()
	@IsInt()
	@Min(1)
	page?: number;

	@ToTrimmedLowerCase()
	@IsOptional()
	@IsIn(Object.values(ROLES))
	role?: Role;

	@ToTrimmed()
	@IsOptional()
	@IsString()
	search?: string;

	@ToTrimmedUpperCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_BY))
	sortBy?: SortBy;

	@ToTrimmedUpperCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_ORDER))
	sortOrder?: SortOrder;
}
