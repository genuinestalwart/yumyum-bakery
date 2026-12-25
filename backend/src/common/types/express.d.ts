import type { Role } from './roles.types.js';

declare global {
	namespace Express {
		interface Request {
			user?: { id: string; role: Role };
		}
	}
}
