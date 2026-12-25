import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsInt,
	IsNotEmpty,
	IsString,
	IsUrl,
	IsUUID,
	Matches,
	Max,
	MaxLength,
	Min,
} from 'class-validator';
import { REGEX_MIN_PRICE } from 'src/common/constants/regex.constants.js';
import { ToTrimmed } from 'src/common/decorators/transform.decorators.js';

export class CreateMenuItemDto {
	@IsArray()
	@ArrayNotEmpty()
	@IsUUID(4, { each: true })
	categories: string[];

	@ToTrimmed()
	@IsString()
	@IsNotEmpty()
	@MaxLength(500)
	description: string;

	@ToTrimmed()
	@IsUrl()
	@MaxLength(2048)
	image: string;

	@IsBoolean()
	isPreOrderOnly: boolean;

	@ToTrimmed()
	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	name: string;

	@IsInt()
	@Max(1440)
	@Min(5)
	prepTime: number;

	@IsString()
	@IsNotEmpty()
	@Matches(REGEX_MIN_PRICE)
	price: string;
}
