import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
} from '@nestjs/common';
import { Auth0Service } from 'src/auth0/auth0.service.js';
import { FindProtectedManyUsersDto } from './dto/find-protected-many-users.dto.js';
import { SORT_BY } from './users.types.js';
import {
	type RequestedBy,
	ROLES,
	ROLE_PREFIX,
	type Role,
} from 'src/common/types/roles.types.js';
import { ProtectedUserResponseDto } from './dto/protected-user-response.dto.js';
import { PublicUserResponseDto } from './dto/public-user-response.dto.js';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { serializeProtectedUser, serializePublicUser } from './users.utils.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import { FindPublicManyUsersDto } from './dto/find-public-many-users.dto.js';
import { getSortOrder } from 'src/common/utils/sort-order.util.js';
import { ENV } from 'src/config/env.js';

@Injectable()
export class UsersService {
	private readonly logger = createLogger(UsersService.name);
	private publicFields = 'app_metadata,name,picture,user_id';
	private protectedFields = `blocked,created_at,email,email_verified,identities,updated_at,${this.publicFields}`;
	constructor(private readonly auth0Service: Auth0Service) {}

	async findProtectedMany(
		dto: FindProtectedManyUsersDto,
	): Promise<ProtectedUserResponseDto[]> {
		let query = `identities.connection:"${ENV.AUTH0_CONNECTION}"`;
		const sortBy = dto.sortBy ? SORT_BY[dto.sortBy] : SORT_BY.NAME;

		if (dto.isBlocked !== undefined) {
			query += ` AND blocked:${dto.isBlocked}`;
		}

		if (dto.role) {
			query += ` AND app_metadata.role:"${ROLE_PREFIX + dto.role}"`;
		}

		if (dto.search) {
			const regex = /([\+\-\!\(\)\{\}\[\]\^\'\"\~\*\?\:\\\/]|\&\&|\|\|)/g;
			const sanitizedSearch = dto.search.replace(regex, '\\$1');
			query += ` AND (name:*${sanitizedSearch}* OR email:*${sanitizedSearch}*)`;
		}

		const { data: users } = await this.auth0Service.users.list({
			fields: this.protectedFields,
			include_fields: true,
			page: dto.page ? dto.page - 1 : 0,
			per_page: dto.limit ?? 20,
			primary_order: true,
			q: query,
			search_engine: 'v3',
			sort: `${sortBy}:${getSortOrder(dto.sortOrder) === 'desc' ? -1 : 1}`,
		});

		return users.map((user) => serializeProtectedUser(user));
	}

	async findPublicMany(
		dto: FindPublicManyUsersDto,
	): Promise<PublicUserResponseDto[]> {
		const { data: users } = await this.auth0Service.users.list({
			fields: this.publicFields,
			include_fields: true,
			page: dto.page ? dto.page - 1 : 0,
			per_page: dto.limit ?? 20,
			primary_order: true,
			q: `identities.connection:"${ENV.AUTH0_CONNECTION}" And (${dto.userIds.map((id) => `user_id:"${id}"`).join(' OR ')})`,
			search_engine: 'v3',
			sort: 'name:1',
		});

		return users.map((user) => serializePublicUser(user));
	}

	async findProtectedOne(id: string): Promise<ProtectedUserResponseDto> {
		const params = { fields: this.protectedFields, include_fields: true };
		const user = await this.auth0Service.users.get(id, params);
		return serializeProtectedUser(user);
	}

	async findPublicOne(id: string): Promise<PublicUserResponseDto> {
		const params = { fields: this.publicFields, include_fields: true };
		const user = await this.auth0Service.users.get(id, params);
		return serializePublicUser(user);
	}

	async updateProfile(
		dto: UpdateUserProfileDto,
		requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		if (Object.keys(dto).length === 0) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		const { blocked, role } = await this.findProtectedOne(requester.id);
		this.ensureNotBlocked(blocked, role);
		const user = await this.auth0Service.users.update(requester.id, dto);
		return serializeProtectedUser(user);
	}

	ensureNotBlocked(isBlocked: boolean, role: Role): void {
		if (isBlocked) {
			if (role === ROLES.MANAGER || role === ROLES.STAFF) {
				this.logger.warn(`Employee is currently deactivated`);
				throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
			}

			if (role === ROLES.CUSTOMER) {
				this.logger.warn(`CUSTOMER is currently banned`);
				throw new ForbiddenException(ERROR_MESSAGES.FORBIDDEN);
			}
		}
	}

	async ensureVerifiedUser(id: string): Promise<void> {
		const { emailVerified } = await this.findProtectedOne(id);

		if (!emailVerified) {
			throw new ForbiddenException(ERROR_MESSAGES.FORBIDDEN);
		}
	}
}
