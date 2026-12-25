import { Controller, Post, Body, Patch, Param } from '@nestjs/common';
import { EmployeesService } from './employees.service.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { Requester } from 'src/common/decorators/requester.decorator.js';
import { ROLES, type RequestedBy } from 'src/common/types/roles.types.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';
import { ApiCreateEmployeeResource } from './employees.decorators.js';
import { UpdateEmployeeRoleDto } from './dto/update-employee-role.dto.js';
import { ProtectedUserResponseDto } from 'src/users/dto/protected-user-response.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
	ApiGlobalErrors,
	ApiUpdateResource,
} from 'src/common/decorators/swagger.decorators.js';

@ApiGlobalErrors()
@ApiTags('Employees')
@Controller('employees')
export class EmployeesController {
	constructor(private readonly employeesService: EmployeesService) {}

	@ApiCreateEmployeeResource()
	@ApiOperation({ summary: 'Create a new MANAGER or STAFF' })
	@Post()
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	create(
		@Body() body: CreateEmployeeDto,
		@Requester() requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		return this.employeesService.create(body, requester.role);
	}

	@ApiOperation({ summary: "Update a MANAGER or STAFF's role" })
	@ApiUpdateResource({ type: ProtectedUserResponseDto })
	@Patch(':id/role')
	@RequireRoles(ROLES.ADMIN)
	async updateRole(
		@Body() body: UpdateEmployeeRoleDto,
		@Param('id') id: string,
	): Promise<ProtectedUserResponseDto> {
		return this.employeesService.updateRole(body, id);
	}

	@ApiOperation({ summary: "Deactivate an MANAGER or STAFF's account" })
	@ApiUpdateResource({ type: ProtectedUserResponseDto })
	@Patch(':id/deactivate')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async deactivate(
		@Param('id') id: string,
		@Requester() requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		return this.employeesService.deactivate(id, requester.role);
	}

	@ApiOperation({ summary: "Reactivate an MANAGER or STAFF's account" })
	@ApiUpdateResource({ type: ProtectedUserResponseDto })
	@Patch(':id/reactivate')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async reactivate(
		@Param('id') id: string,
		@Requester() requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		return this.employeesService.reactivate(id, requester.role);
	}
}
