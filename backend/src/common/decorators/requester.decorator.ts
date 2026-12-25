import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { RequestedBy } from '../types/roles.types.js';
import type { Request } from 'express';

export const Requester = createParamDecorator(
	(data: unknown, ctx: ExecutionContext) => {
		const request: Request = ctx.switchToHttp().getRequest();
		return request.user as RequestedBy;
	},
);
