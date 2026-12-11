"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  buildFilterQuery,
  DEFAULT_FILTERS,
  parseFilters,
  type ProductFilters,
} from "@/lib/product-filters";

export function useProductFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const latest = useRef(filters);
  useEffect(() => {
    latest.current = filters;
  }, [filters]);

  const update = useCallback(
    (patch: Partial<ProductFilters>, mode: "push" | "replace" = "replace") => {
      const next = { ...latest.current, page: 1, ...patch };
      const query = buildFilterQuery(next);
      router[mode](query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  const actions = useMemo(
    () => ({
      setPage: (page: number) => update({ page }, "push"),
      setSearch: (search: string) => update({ search }),
      setCategoryId: (categoryId: number | null) => update({ categoryId }),
      setSort: (sort: ProductFilters["sort"]) => update({ sort }),
      reset: () => update(DEFAULT_FILTERS),
    }),
    [update],
  );

  return { filters, ...actions };
}
