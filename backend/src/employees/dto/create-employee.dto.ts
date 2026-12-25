import {
	IsEmail,
	IsIn,
	IsLowercase,
	IsNotEmpty,
	IsString,
	MaxLength,
} from 'class-validator';
import {
	ToTrimmed,
	ToTrimmedLowerCase,
} from 'src/common/decorators/transform.decorators.js';
import { ASSIGNABLE_ROLES, type AssignableRole } from '../employees.types.js';

export class CreateEmployeeDto {
	@ToTrimmedLowerCase()
	@IsEmail()
	@IsLowercase()
	@MaxLength(255)
	email: string;

	@ToTrimmed()
	@IsString()
	@IsNotEmpty()
	@MaxLength(30)
	name: string;

	@ToTrimmedLowerCase()
	@IsIn(ASSIGNABLE_ROLES)
	role: AssignableRole;
}
