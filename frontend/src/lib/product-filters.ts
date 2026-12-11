import { z } from "zod";

export const SORT_VALUES = [
  "createdAt:desc",
  "createdAt:asc",
  "price:asc",
  "price:desc",
  "name:asc",
] as const;

export const SORT_LABELS: Record<(typeof SORT_VALUES)[number], string> = {
  "createdAt:desc": "Mới nhất",
  "createdAt:asc": "Cũ nhất",
  "price:asc": "Giá tăng dần",
  "price:desc": "Giá giảm dần",
  "name:asc": "Tên A-Z",
};

const filtersSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  search: z
    .string()
    .transform((s) => s.trim().slice(0, 100))
    .catch(""),
  categoryId: z.coerce.number().int().positive().nullable().catch(null),
  sort: z.enum(SORT_VALUES).catch("createdAt:desc"),
});

export type ProductFilters = z.infer<typeof filtersSchema>;

export const DEFAULT_FILTERS: ProductFilters = {
  page: 1,
  search: "",
  categoryId: null,
  sort: "createdAt:desc",
};

export function parseFilters(
  params: Iterable<[string, string]>,
): ProductFilters {
  return filtersSchema.parse(Object.fromEntries(params));
}

export function buildFilterQuery(filters: ProductFilters): string {
  const query = new URLSearchParams();
  if (filters.page !== DEFAULT_FILTERS.page)
    query.set("page", String(filters.page));
  if (filters.search !== DEFAULT_FILTERS.search)
    query.set("search", filters.search);
  if (filters.categoryId !== null)
    query.set("categoryId", String(filters.categoryId));
  if (filters.sort !== DEFAULT_FILTERS.sort) query.set("sort", filters.sort);

  return query.toString();
}
