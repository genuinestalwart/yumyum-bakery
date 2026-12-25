import { IsIn } from 'class-validator';
import { ToTrimmedLowerCase } from 'src/common/decorators/transform.decorators.js';
import { ASSIGNABLE_ROLES, type AssignableRole } from '../employees.types.js';

export class UpdateEmployeeRoleDto {
	@ToTrimmedLowerCase()
	@IsIn(ASSIGNABLE_ROLES)
	role: AssignableRole;
}
