"use client";

import clsx from "clsx";
import { useQuery } from "@tanstack/react-query";
import { productsQueryOptions } from "@/lib/queries/products";
import { useProductFilters } from '@/hooks/use-product-filters';

const PAGE_SIZE = 3;
const vnd = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

export function ProductList() {
  const { filters, setPage, reset } = useProductFilters();

  const { data, isPending, isError, error, isPlaceholderData, refetch } =
    useQuery(productsQueryOptions({ ...filters, limit: PAGE_SIZE }))

  if (isPending) {
    return <p role="status">Đang tải sản phẩm...</p>;
  }

  if (isError) {
    return (
      <div role="alert" className="space-y-2">
        <p className="text-red-600">{error.message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded border px-3 py-1"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (data.items.length === 0) {
    return (
      <div role="status" className="space-y-2">
        <p>Không tìm thấy sản phẩm phù hợp.</p>
        <button
          type="button"
          onClick={reset}
          className="rounded border px-3 py-1"
        >
          Xoá bộ lọc
        </button>
      </div>
    );
  }

  const { totalPages, total } = data.meta;

  return (
    <section aria-busy={isPlaceholderData}>
      <p className="mb-3 text-sm text-gray-600">{total} sản phẩm</p>
      <ul
        className={clsx(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
          isPlaceholderData && "opacity-60",
        )}
      >
        {data.items.map((product) => (
          <li key={product.id} className="rounded border p-4">
            <h2 className="font-medium">{product.name}</h2>
            <p className="text-blue-600">{vnd.format(product.price)}</p>
            <p className="text-sm text-gray-600">{product.category.name}</p>
            {product.description && (
              <p className="line-clamp-2 text-sm">{product.description}</p>
            )}
          </li>
        ))}
      </ul>

      <nav
        aria-label="Phân trang"
        className="mt-6 flex items-center justify-center gap-4"
      >
        <button
          type="button"
          disabled={filters.page === 1}
          onClick={() => setPage(filters.page - 1)}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          Trước
        </button>
        <span>
          Trang {filters.page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={isPlaceholderData || filters.page >= totalPages}
          onClick={() => setPage(filters.page + 1)}
          className="rounded border px-3 py-1 disabled:opacity-50"
        >
          Sau
        </button>
      </nav>
    </section>
  );
}
