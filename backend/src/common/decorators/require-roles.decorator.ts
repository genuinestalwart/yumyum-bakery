import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { RolesGuard } from '../guards/roles.guard.js';
import type { Role } from '../types/roles.types.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '../guards/auth.guard.js';

export const RequireRoles = (...roles: Role[]) => {
	return applyDecorators(
		ApiBearerAuth(),
		UseGuards(AuthGuard),
		SetMetadata('roles', roles),
		UseGuards(RolesGuard),
	);
};
