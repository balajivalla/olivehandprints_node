
import { redirect } from "next/navigation";

import { AlertCircle } from "lucide-react";

import CategorySidebar from "@/components/categories/CategorySidebar";

import ProductGrid from "@/components/products/ProductGrid";

import ProductSearch from "@/components/products/ProductSearch";

import ProductPagination from "@/components/products/ProductPagination";

import ProductFilters from "@/components/products/ProductFilters";

import ProductSort from "@/components/products/ProductSort";

import {
  getCategories,
  getProducts,
} from "@/lib/store-api";

import {
  buildProductUrl,
  parseProductFilters,
  type ProductSearchParams,
} from "@/lib/product-url";

interface ProductListingProps {
  searchParams: Promise<ProductSearchParams>;
}

export default async function ProductListing({
  searchParams,
}: ProductListingProps) {
  // =====================================
  // 1. Read URL parameters
  // =====================================

  const params = await searchParams;

  // Reuse product-url.ts
  const filters = parseProductFilters(params);

  const page = filters.page ?? 1;

  const limit = filters.limit ?? 12;

  // =====================================
  // 2. Validate price range
  // =====================================

  const invalidPriceRange =
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice;

  // =====================================
  // 3. Retrieve categories and products
  // =====================================

  const [categories, productResult] =
    await Promise.all([
      getCategories(),

      invalidPriceRange
        ? Promise.resolve(null)
        : getProducts(
            page,
            limit,
            filters
          ),
    ]);

  const products =
    productResult?.products ?? [];

  const total =
    productResult?.total ?? 0;

  const totalPages =
    productResult?.totalPages ?? 0;

  // =====================================
  // 4. Validate pagination
  // =====================================

  const lastPage = Math.max(
    1,
    totalPages
  );

  if (
    !invalidPriceRange &&
    page > lastPage
  ) {
    redirect(
      buildProductUrl({
        ...filters,
        page: lastPage,
      })
    );
  }

  // =====================================
  // 5. Identify selected category
  // =====================================

  const allCategories = categories.flatMap(
    (category) => [
      category,
      ...(category.children ?? []),
    ]
  );

  const selectedCategory =
    allCategories.find(
      (category) =>
        category.id === filters.categoryId
    );

  // =====================================
  // 6. Calculate product count
  // =====================================

  const startProduct =
    total === 0
      ? 0
      : (page - 1) * limit + 1;

  const endProduct =
    total === 0
      ? 0
      : Math.min(page * limit, total);

  // Refresh form defaults when filters change
  const filterKey = buildProductUrl({
    ...filters,
    page: 1,
  });

  // =====================================
  // 7. Render product listing
  // =====================================

  return (
    <div className="space-y-8">

      {/* Product Search */}
      <ProductSearch
        key={filterKey}
        filters={filters}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">

        {/* Left Sidebar */}
        <div className="space-y-6">

          <CategorySidebar
            categories={categories}
            filters={filters}
          />

          <ProductFilters
            key={filterKey}
            filters={filters}
          />

        </div>

        {/* Main Product Listing */}
        <section className="min-w-0">

          {/* Listing Header */}
          <div className="mb-6 space-y-4">

            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {selectedCategory?.name ??
                  "All Products"}
              </h2>

              {filters.search && (
                <p className="mt-2 text-sm text-gray-600">

                  Search results for:{" "}

                  <span className="font-semibold">
                    {filters.search}
                  </span>

                </p>
              )}
            </div>

            {/* Product Count and Sorting */}
            <div className="flex flex-wrap items-center justify-between gap-4">

              <p className="text-sm text-gray-500">
                {invalidPriceRange
                  ? "Please correct the price range"
                  : total > 0
                    ? `Showing ${startProduct}-${endProduct} of ${total} products`
                    : "0 products found"}
              </p>

              <ProductSort
                filters={filters}
              />

            </div>
          </div>

          {/* Invalid Price Range */}
          {invalidPriceRange ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >
              <AlertCircle
                size={22}
                className="shrink-0"
              />

              <div>
                <h3 className="font-semibold">
                  Invalid price range
                </h3>

                <p className="mt-1 text-sm">
                  Minimum price cannot be greater
                  than maximum price. Please update
                  your filters.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Product Grid */}
              <ProductGrid
                products={products}
              />

              {/* Product Pagination */}
              <ProductPagination
                currentPage={page}
                totalPages={totalPages}
                filters={filters}
              />
            </>
          )}

        </section>
      </div>
    </div>
  );
}