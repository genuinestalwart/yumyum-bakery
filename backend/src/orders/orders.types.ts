import { OrderStatus } from 'prisma/generated/enums.js';
const { ACCEPTED, CANCELLED, FAILED, REJECTED } = OrderStatus;

export const QUERY_STATUSES = {
	ACCEPTED,
	CANCELLED,
	FAILED,
	FINISHED: 'FINISHED',
	ONGOING: 'ONGOING',
	REJECTED,
} as const;

export type QueryStatus = keyof typeof QUERY_STATUSES;
export const SORT_BY = { AMOUNT: 'amount', CREATED_AT: 'createdAt' } as const;
export type SortBy = keyof typeof SORT_BY;
