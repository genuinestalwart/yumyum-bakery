export const SORT_BY = { AMOUNT: 'amount', CREATED_AT: 'createdAt' } as const;
export type SortBy = keyof typeof SORT_BY;
