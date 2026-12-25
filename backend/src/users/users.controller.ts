import { Controller, Get, Body, Patch, Param, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { Requester } from 'src/common/decorators/requester.decorator.js';
import { type RequestedBy, ROLES } from 'src/common/types/roles.types.js';
import { ApiProtectedUserResource } from './users.decorators.js';
import {
	ApiGlobalErrors,
	ApiNotFoundAndOk,
} from 'src/common/decorators/swagger.decorators.js';
import { ProtectedUserResponseDto } from './dto/protected-user-response.dto.js';
import { PublicUserResponseDto } from './dto/public-user-response.dto.js';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto.js';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindPublicManyUsersDto } from './dto/find-public-many-users.dto.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';

@ApiGlobalErrors()
@ApiTags('Users')
@Controller('users')
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@ApiOkResponse({ type: [PublicUserResponseDto] })
	@ApiOperation({ summary: 'Find many public users' })
	@Get()
	async findPublicMany(
		@Query() query: FindPublicManyUsersDto,
	): Promise<PublicUserResponseDto[]> {
		return this.usersService.findPublicMany(query);
	}

	@ApiProtectedUserResource()
	@ApiOperation({ summary: 'Find a protected user' })
	@Get('me')
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async findProtectedOne(
		@Requester() requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		return this.usersService.findProtectedOne(requester.id);
	}

	@ApiNotFoundAndOk({ type: PublicUserResponseDto })
	@ApiOperation({ summary: 'Find a public user' })
	@Get(':id')
	async findPublicOne(@Param('id') id: string): Promise<PublicUserResponseDto> {
		return this.usersService.findPublicOne(id);
	}

	@ApiOperation({ summary: "Update a user's profile" })
	@ApiProtectedUserResource()
	@Patch('me/profile')
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async updateProfile(
		@Body() body: UpdateUserProfileDto,
		@Requester() requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		return this.usersService.updateProfile(body, requester);
	}
}
