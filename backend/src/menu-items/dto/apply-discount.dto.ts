import { Type } from 'class-transformer';
import {
	IsDate,
	IsInt,
	IsOptional,
	Max,
	Min,
	ValidateIf,
} from 'class-validator';

export class ApplyDiscountDto {
	@Type(() => Date)
	@IsDate()
	from: Date;

	@IsInt()
	@Max(100)
	@Min(0)
	rate: number;

	@IsOptional()
	@ValidateIf((_, value) => value !== null)
	@Type(() => Date)
	@IsDate()
	until?: Date | null;
}
