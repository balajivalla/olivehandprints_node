
import Form from "next/form";

import Link from "next/link";

import {
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import type {
  ProductFilters as ProductFilterValues,
} from "@/types/store";

import {
  buildProductQuery,
  buildProductUrl,
} from "@/lib/product-url";

interface ProductFiltersProps {
  filters: ProductFilterValues;
}

const inputClass =
  "w-full rounded-lg border border-gray-300 " +
  "bg-white px-3 py-2.5 text-sm outline-none " +
  "focus:border-green-700 focus:ring-2 " +
  "focus:ring-green-100";

export default function ProductFilters({
  filters,
}: ProductFiltersProps) {
  // Preserve only filters that are not
  // controlled by this form.
  const preservedFilters: ProductFilterValues = {
    search: filters.search,

    categoryId: filters.categoryId,

    sort: filters.sort,

    limit: filters.limit,
  };

  const hiddenFields = Array.from(
    buildProductQuery(
      preservedFilters
    ).entries()
  );

  // Clear only price, stock and featured filters
  const clearFiltersUrl = buildProductUrl({
    ...preservedFilters,
    page: 1,
  });

  const invalidPriceRange =
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice;

  return (
    <aside className="rounded-xl border border-gray-200 bg-white p-5">

      {/* Filter Heading */}
      <div className="mb-6 flex items-center gap-2">

        <SlidersHorizontal
          size={20}
          className="text-green-800"
        />

        <h2 className="text-lg font-semibold">
          Filters
        </h2>

      </div>

      <Form
        action="/products"
        className="space-y-6"
      >

        {/* Preserve other filters */}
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

        {/* Price Range */}
        <fieldset className="space-y-3">

          <legend className="mb-3 font-semibold text-gray-900">
            Price Range
          </legend>

          {/* Minimum Price */}
          <div>
            <label
              htmlFor="minPrice"
              className="mb-2 block text-sm text-gray-600"
            >
              Minimum Price (₹)
            </label>

            <input
              id="minPrice"
              name="minPrice"
              type="number"
              min={0}
              max={99999999.99}
              step="0.01"
              defaultValue={
                filters.minPrice ?? ""
              }
              placeholder="0"
              className={inputClass}
              aria-invalid={invalidPriceRange}
            />
          </div>

          {/* Maximum Price */}
          <div>
            <label
              htmlFor="maxPrice"
              className="mb-2 block text-sm text-gray-600"
            >
              Maximum Price (₹)
            </label>

            <input
              id="maxPrice"
              name="maxPrice"
              type="number"
              min={0}
              max={99999999.99}
              step="0.01"
              defaultValue={
                filters.maxPrice ?? ""
              }
              placeholder="1000"
              className={inputClass}
              aria-invalid={invalidPriceRange}
            />
          </div>

          {/* Price Validation */}
          {invalidPriceRange && (
            <p
              role="alert"
              className="text-xs text-red-600"
            >
              Minimum price cannot exceed
              maximum price.
            </p>
          )}

        </fieldset>

        {/* Stock Availability */}
        <fieldset className="border-t border-gray-200 pt-5">

          <legend className="pr-2 font-semibold text-gray-900">
            Availability
          </legend>

          <select
            name="inStock"
            aria-label="Product availability"
            defaultValue={
              filters.inStock === undefined
                ? ""
                : String(filters.inStock)
            }
            className={inputClass}
          >

            <option value="">
              All Products
            </option>

            <option value="true">
              In Stock Only
            </option>

            <option value="false">
              Out of Stock
            </option>

          </select>

        </fieldset>

        {/* Featured Products */}
        <fieldset className="border-t border-gray-200 pt-5">

          <legend className="pr-2 font-semibold text-gray-900">
            Product Collection
          </legend>

          <select
            name="featured"
            aria-label="Product collection"
            defaultValue={
              filters.featured === undefined
                ? ""
                : String(filters.featured)
            }
            className={inputClass}
          >

            <option value="">
              All Products
            </option>

            <option value="true">
              Featured Products
            </option>

            <option value="false">
              Non-featured Products
            </option>

          </select>

        </fieldset>

        {/* Filter Actions */}
        <div className="space-y-3 border-t border-gray-200 pt-5">

          <button
            type="submit"
            className="w-full rounded-lg bg-green-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            Apply Filters
          </button>

          <Link
            href={clearFiltersUrl}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <RotateCcw size={16} />

            Clear Filters
          </Link>

        </div>

      </Form>
    </aside>
  );
}