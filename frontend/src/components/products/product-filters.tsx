"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useProductFilters } from "@/hooks/use-product-filters";
import { categoriesQueryOptions } from "@/lib/queries/categories";
import { SORT_LABELS, SORT_VALUES } from "@/lib/product-filters";

export function ProductFilters() {
  const { filters, setSearch, setCategoryId, setSort, reset } =
    useProductFilters();
  const { data: categories } = useQuery(categoriesQueryOptions());

  const [text, setText] = useState(filters.search);
  const committed = useRef(filters.search);
  const debouncedText = useDebouncedValue(text, 400);

  useEffect(() => {
    if (filters.search !== committed.current) {
      committed.current = filters.search;
      setText(filters.search);
    }
  }, [filters.search]);

  useEffect(() => {
    const value = debouncedText.trim();
    if (value !== committed.current) {
      committed.current = value;
      setSearch(value);
    }
  }, [debouncedText, setSearch]);

  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="mb-4 flex flex-wrap gap-3"
    >
      <input
        type="search"
        aria-label="Tìm sản phẩm"
        placeholder="Tìm theo tên hoặc mô tả"
        maxLength={100}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="rounded border px-3 py-2"
      />
      <select
        aria-label="Danh mục"
        value={filters.categoryId ?? ""}
        onChange={(e) =>
          setCategoryId(e.target.value === "" ? null : Number(e.target.value))
        }
        className="rounded border px-3 py-2"
      >
        <option value="">Tất cả danh mục</option>
        {categories?.items.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <select
        aria-label="Sắp xếp"
        value={filters.sort}
        onChange={(e) =>
          setSort(e.target.value as (typeof SORT_VALUES)[number])
        }
        className="rounded border px-3 py-2"
      >
        {SORT_VALUES.map((value) => (
          <option key={value} value={value}>
            {SORT_LABELS[value]}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={reset}
        className="rounded border px-3 py-2"
      >
        Xoá bộ lọc
      </button>
    </form>
  );
}
