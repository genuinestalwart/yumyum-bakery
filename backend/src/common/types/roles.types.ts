import { ENV } from 'src/config/env.js';

export const ROLES = {
	ADMIN: 'admin',
	CUSTOMER: 'customer',
	MANAGER: 'manager',
	STAFF: 'staff',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
export type RequestedBy = { id: string; role: Role };
export const ROLE_PREFIX = 'yyb_';

export const ROLE_IDS: Record<Role, string> = {
	[ROLES.ADMIN]: ENV.AUTH0_ROLE_ADMIN,
	[ROLES.CUSTOMER]: ENV.AUTH0_ROLE_CUSTOMER,
	[ROLES.MANAGER]: ENV.AUTH0_ROLE_MANAGER,
	[ROLES.STAFF]: ENV.AUTH0_ROLE_STAFF,
} as const;
