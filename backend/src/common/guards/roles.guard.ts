import {
	type CanActivate,
	type ExecutionContext,
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Role } from '../types/roles.types.js';
import { ERROR_MESSAGES } from '../constants/errors.constants.js';
import { createLogger } from '../utils/logger.util.js';

@Injectable()
export class RolesGuard implements CanActivate {
	private readonly logger = createLogger(RolesGuard.name);
	constructor(private reflector: Reflector) {}

	/**
	 * Ensures that the requester has at least one of the required roles.
	 */

	canActivate(
		ctx: ExecutionContext,
	): boolean | Promise<boolean> | Observable<boolean> {
		const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
			ctx.getHandler(),
			ctx.getClass(),
		]);

		const request: Request = ctx.switchToHttp().getRequest();
		const { ip, method, url, user } = request;

		if (!user) {
			this.logger.warn(`Requester Not Found | ${method} ${url} | IP: ${ip}`);
			throw new UnauthorizedException(ERROR_MESSAGES.UNAUTHORIZED);
		}

		if (!requiredRoles.includes(user.role)) {
			this.logger.warn(
				`Missing Required Roles | ${method} ${url} | IP: ${ip} | Requester: ${JSON.stringify(user)}`,
			);

			throw new ForbiddenException(ERROR_MESSAGES.FORBIDDEN);
		}

		return true;
	}
}
