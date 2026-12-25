import {
	IsNotEmpty,
	IsString,
	IsUUID,
	Matches,
	MaxLength,
} from 'class-validator';
import { REGEX_MIN_PRICE } from 'src/common/constants/regex.constants.js';
import { ToTrimmed } from 'src/common/decorators/transform.decorators.js';

export class CreateRefundDto {
	@IsString()
	@IsNotEmpty()
	@Matches(REGEX_MIN_PRICE)
	amount: string;

	@IsUUID()
	orderId: string;

	@ToTrimmed()
	@IsString()
	@IsNotEmpty()
	@MaxLength(500)
	reason: string;
}
