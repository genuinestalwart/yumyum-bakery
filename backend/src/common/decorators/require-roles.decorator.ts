import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { RolesGuard } from '../guards/roles.guard';
import type { Role } from '../types/roles.types';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '../guards/auth.guard';

export const RequireRoles = (...roles: Role[]) => {
	return applyDecorators(
		ApiBearerAuth(),
		UseGuards(AuthGuard),
		SetMetadata('roles', roles),
		UseGuards(RolesGuard),
	);
};
