import { Prisma } from 'prisma/generated/client.js';

export const activeStatuses = {
	notIn: [
		'CANCELLED',
		'COMPLETED',
		'DELIVERED',
		'FAILED',
		'PICKED_UP',
		'REJECTED',
	],
} satisfies Prisma.EnumOrderStatusFilter;
