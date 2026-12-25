import {
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeRoleDto } from './dto/update-employee-role.dto.js';
import {
	ROLES,
	ROLE_IDS,
	ROLE_PREFIX,
	type Role,
} from 'src/common/types/roles.types.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { Auth0Service } from 'src/auth0/auth0.service.js';
import { UsersService } from 'src/users/users.service.js';
import { serializeProtectedUser } from 'src/users/users.utils.js';
import { ProtectedUserResponseDto } from 'src/users/dto/protected-user-response.dto.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import { checkIfHigherRole, generatePassword } from './employees.utils.js';
import { ENV } from 'src/config/env.js';
import { ResendService } from 'src/resend/resend.service.js';

@Injectable()
export class EmployeesService {
	private readonly logger = createLogger(EmployeesService.name);

	constructor(
		private readonly auth0Service: Auth0Service,
		private readonly resendService: ResendService,
		private readonly usersService: UsersService,
	) {}

	async create(
		dto: CreateEmployeeDto,
		requesterRole: Role,
	): Promise<ProtectedUserResponseDto> {
		this.ensureHigherRole(requesterRole, ROLES[dto.role]);

		const employee = await this.auth0Service.users.create({
			app_metadata: { role: ROLE_PREFIX + dto.role },
			connection: ENV.AUTH0_CONNECTION,
			email: dto.email,
			email_verified: true,
			name: dto.name,
			password: generatePassword(),
		});

		const id = employee.user_id!;

		try {
			const roles = [ROLE_IDS[dto.role]];
			await this.auth0Service.users.roles.assign(id, { roles });
			this.logger.log(`Employee created successfully | ID: ${id}`);
			return serializeProtectedUser(employee);
		} catch (error) {
			await this.auth0Service.users.delete(id);
			throw error;
		}
	}

	async updateRole(
		dto: UpdateEmployeeRoleDto,
		id: string,
	): Promise<ProtectedUserResponseDto> {
		const employee = await this.usersService.findProtectedOne(id);

		if (!(employee.role === ROLES.MANAGER || employee.role === ROLES.STAFF)) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}

		this.usersService.ensureNotBlocked(employee.blocked, employee.role);

		if (employee.role === dto.role) {
			return employee;
		}

		const oldRoleId = ROLE_IDS[employee.role];
		const newRoleId = ROLE_IDS[dto.role];
		await this.auth0Service.users.roles.delete(id, { roles: [oldRoleId] });

		try {
			await this.auth0Service.users.roles.assign(id, { roles: [newRoleId] });

			try {
				const role = ROLE_PREFIX + dto.role;
				await this.auth0Service.users.update(id, { app_metadata: { role } });
			} catch (appMetadataError) {
				await this.auth0Service.users.roles.delete(id, { roles: [newRoleId] });
				throw appMetadataError;
			}
		} catch (error) {
			await this.auth0Service.users.roles.assign(id, { roles: [oldRoleId] });
			throw error;
		}

		return await this.usersService.findProtectedOne(id);
	}

	async deactivate(
		id: string,
		requesterRole: Role,
	): Promise<ProtectedUserResponseDto> {
		return this.setBlockStatus(true, id, requesterRole);
	}

	async reactivate(
		id: string,
		requesterRole: Role,
	): Promise<ProtectedUserResponseDto> {
		return this.setBlockStatus(false, id, requesterRole);
	}

	private ensureHigherRole(requesterRole: Role, targetRole: Role): void {
		if (!checkIfHigherRole(requesterRole, targetRole)) {
			this.logger.warn(`${requesterRole} can't modify ${targetRole}`);
			throw new ForbiddenException(ERROR_MESSAGES.FORBIDDEN);
		}
	}

	private async setBlockStatus(
		blocked: boolean,
		id: string,
		requesterRole: Role,
	): Promise<ProtectedUserResponseDto> {
		const { role: targetRole } = await this.usersService.findPublicOne(id);

		if (!(targetRole === ROLES.MANAGER || targetRole === ROLES.STAFF)) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}

		this.ensureHigherRole(requesterRole, targetRole);
		const employee = await this.auth0Service.users.update(id, { blocked });
		// await this.resendService.emails.send({});
		const word = blocked ? 'deactivated' : 'reactivated';
		this.logger.log(`Employee ${word} successfully | ID: ${id}`);
		return serializeProtectedUser(employee);
	}
}
