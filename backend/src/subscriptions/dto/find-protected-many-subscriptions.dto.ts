import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsEnum,
	IsIn,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
} from 'class-validator';
import { ScheduleDay, ScheduleSlot } from 'prisma/generated/enums.js';
import {
	QueryToArray,
	QueryToBoolean,
	ToTrimmed,
	ToTrimmedLowerCase,
} from 'src/common/decorators/transform.decorators.js';
import { SORT_ORDER, type SortOrder } from 'src/common/types/sorting.types.js';

export class FindProtectedManySubscriptionsDto {
	@ToTrimmed()
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	customerId?: string;

	@QueryToArray()
	@IsOptional()
	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(ScheduleDay, { each: true })
	days?: ScheduleDay[];

	@QueryToBoolean()
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;

	@QueryToBoolean()
	@IsOptional()
	@IsBoolean()
	isApproved?: boolean;

	@QueryToArray()
	@IsOptional()
	@IsArray()
	@ArrayNotEmpty()
	@IsUUID(4, { each: true })
	menuItems?: string[];

	@QueryToArray()
	@IsOptional()
	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(ScheduleSlot, { each: true })
	slots?: ScheduleSlot[];

	@ToTrimmedLowerCase()
	@IsOptional()
	@IsIn(Object.keys(SORT_ORDER))
	sortOrder?: SortOrder;
}
