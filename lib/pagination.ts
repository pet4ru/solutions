import { z } from 'zod';

export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

/**
 * limit: 1..MAX_LIMIT, больше — обрезаем до MAX_LIMIT, мусор — DEFAULT_LIMIT.
 * offset: ≥ 0, мусор и отрицательные — 0.
 */
export const PaginationQuery = z.object({
  limit: z.coerce
    .number()
    .int()
    .positive()
    .catch(DEFAULT_LIMIT)
    .transform((value) => Math.min(value, MAX_LIMIT)),
  offset: z.coerce.number().int().min(0).catch(0),
});

export type Pagination = z.infer<typeof PaginationQuery>;

export const DEFAULT_PAGINATION: Pagination = { limit: DEFAULT_LIMIT, offset: 0 };

/** Разбирает ?limit= и ?offset= из query-строки. Никогда не бросает. */
export function parsePagination(params: {
  limit?: string | string[] | null;
  offset?: string | string[] | null;
}): Pagination {
  const parsed = PaginationQuery.safeParse({
    limit: typeof params.limit === 'string' ? params.limit : undefined,
    offset: typeof params.offset === 'string' ? params.offset : undefined,
  });
  return parsed.success ? parsed.data : DEFAULT_PAGINATION;
}
