import { ProductFilters } from "@/components/products/product-filters";
import { ProductList } from "@/components/products/product-list";
import { Suspense } from "react";

export const metadata = { title: "Sản phẩm | TaskFlow" };

export default function ProductsPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Sản phẩm</h1>
      <Suspense fallback={<p role="status">Đang tải...</p>}>
        <ProductFilters />
        <ProductList />
      </Suspense>
    </main>
  );
}
