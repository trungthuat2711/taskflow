import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Paginated, Product } from "@/lib/types";

export interface ProductListParams {
  page: number;
  limit: number;
  search: string;
  categoryId: number | null;
  sort: string;
}

function toQueryString(params: ProductListParams): string {
  const query = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
    sort: params.sort,
  });
  const search = params.search.trim();
  if (search) {
    query.set("search", search);
  }
  if (params.categoryId !== null) {
    query.set("categoryId", String(params.categoryId));
  }
  return query.toString();
}

export function productsQueryOptions(params: ProductListParams) {
  return queryOptions({
    queryKey: ["products", "list", params] as const,
    queryFn: ({ signal }) =>
      apiFetch<Paginated<Product>>(`/products?${toQueryString(params)}`, {
        signal,
      }),
    placeholderData: keepPreviousData,
  });
}
