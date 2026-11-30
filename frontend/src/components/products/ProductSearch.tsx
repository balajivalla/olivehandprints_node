
import Form from "next/form";

import Link from "next/link";

import {
  Search,
  X,
} from "lucide-react";

import type {
  ProductFilters,
} from "@/types/store";

import {
  buildProductQuery,
  buildProductUrl,
} from "@/lib/product-url";

interface ProductSearchProps {
  filters: ProductFilters;
}

export default function ProductSearch({
  filters,
}: ProductSearchProps) {
  // Preserve all filters except search and page
  const preservedQuery = buildProductQuery({
    ...filters,

    search: undefined,

    page: undefined,
  });

  const hiddenFields = Array.from(
    preservedQuery.entries()
  );

  return (
    <Form
      action="/products"
      className="flex flex-wrap items-center gap-3"
    >

      {/* Preserve existing filters */}
      {hiddenFields.map(
        ([name, value]) => (
          <input
            key={name}
            type="hidden"
            name={name}
            value={value}
          />
        )
      )}

      {/* Search Input */}
      <div className="relative min-w-0 flex-1">

        <Search
          size={20}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="search"
          name="search"
          aria-label="Search products"
          defaultValue={filters.search ?? ""}
          maxLength={200}
          placeholder="Search products..."
          className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-12 pr-4 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
        />

      </div>

      {/* Search Button */}
      <button
        type="submit"
        className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white transition hover:bg-green-900"
      >
        Search
      </button>

      {/* Clear Search */}
      {filters.search && (
        <Link
          href={buildProductUrl({
            ...filters,

            search: undefined,

            page: 1,
          })}
          aria-label="Clear search"
          title="Clear search"
          className="rounded-lg border border-gray-300 bg-white p-3 text-gray-600 hover:bg-gray-100"
        >
          <X size={20} />
        </Link>
      )}

    </Form>
  );
}