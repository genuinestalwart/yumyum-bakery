import {
	type CanActivate,
	type ExecutionContext,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ROLE_PREFIX, type Role } from '../types/roles.types';
import { auth } from 'express-oauth2-jwt-bearer';
import { ERROR_MESSAGES } from '../constants/errors.constants';
import { createLogger } from '../utils/logger.util';
import { ENV } from 'src/config/env';

@Injectable()
export class AuthGuard implements CanActivate {
	private checkJWT = auth({
		audience: ENV.AUTH0_IDENTIFIER,
		issuerBaseURL: `https://${ENV.AUTH0_DOMAIN}/`,
	});

	private readonly logger = createLogger(AuthGuard.name);

	/**
	 * Validates the access token and extracts the requester's id and role from it.
	 *
	 * @throws {UnauthorizedException} If the access token is invalid
	 * or doesn't contain requester's id and role.
	 */
	async canActivate(ctx: ExecutionContext): Promise<boolean> {
		const request: Request = ctx.switchToHttp().getRequest();
		const response: Response = ctx.switchToHttp().getResponse();
		const { method, url, ip } = request;

		try {
			await new Promise<void>((resolve, reject) => {
				const next = (error: any) => (error ? reject(error) : resolve());
				this.checkJWT(request, response, next);
			});
		} catch (error) {
			const stack = error instanceof Error ? error.stack : undefined;
			this.logger.warn('JWT Validation Failed', stack);
			throw new UnauthorizedException(ERROR_MESSAGES.UNAUTHORIZED);
		}

		const payload = request.auth?.payload;
		const key = `${ENV.AUTH0_IDENTIFIER}/roles`;
		const rolesInToken = payload?.[key] as string[] | undefined;
		const id = payload?.sub;

		if (!id || !rolesInToken || rolesInToken.length === 0) {
			this.logger.warn(`Requester Missing | ${method} ${url} | IP: ${ip}`);
			throw new UnauthorizedException(ERROR_MESSAGES.UNAUTHORIZED);
		}

		const sanitizedRoles = rolesInToken
			.filter((role) => role.startsWith(ROLE_PREFIX))
			.map((role) => role.slice(ROLE_PREFIX.length));

		request.user = { id, role: sanitizedRoles[0] as Role };
		return true;
	}
}
