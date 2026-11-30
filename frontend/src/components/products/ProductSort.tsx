
"use client";

import { useRouter } from "next/navigation";

import { useTransition } from "react";

import {
  ArrowDownUp,
  LoaderCircle,
} from "lucide-react";

import type {
  ProductFilters,
  ProductSort as ProductSortValue,
} from "@/types/store";

import {
  buildProductUrl,
} from "@/lib/product-url";

interface ProductSortProps {
  filters: ProductFilters;
}

const sortOptions: {
  value: ProductSortValue;
  label: string;
}[] = [
  {
    value: "newest",
    label: "Newest First",
  },
  {
    value: "oldest",
    label: "Oldest First",
  },
  {
    value: "price_asc",
    label: "Price: Low to High",
  },
  {
    value: "price_desc",
    label: "Price: High to Low",
  },
  {
    value: "name_asc",
    label: "Name: A to Z",
  },
  {
    value: "name_desc",
    label: "Name: Z to A",
  },
];

export default function ProductSort({
  filters,
}: ProductSortProps) {
  const router = useRouter();

  const [isPending, startTransition] =
    useTransition();

  const selectedSort =
    filters.sort ?? "newest";

  function handleSortChange(
    sort: ProductSortValue
  ) {
    const url = buildProductUrl({
      ...filters,

      sort,

      page: 1,
    });

    startTransition(() => {
      router.push(url, {
        scroll: false,
      });
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">

      {/* Sorting Label */}
      <label
        htmlFor="product-sort"
        className="flex items-center gap-2 text-sm font-medium text-gray-600"
      >
        <ArrowDownUp size={17} />

        Sort By:
      </label>

      {/* Sorting Dropdown */}
      <select
        id="product-sort"
        value={selectedSort}
        disabled={isPending}
        onChange={(event) =>
          handleSortChange(
            event.target.value as ProductSortValue
          )
        }
        className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:opacity-60"
      >
        {sortOptions.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      {/* Sorting Indicator */}
      {isPending && (
        <LoaderCircle
          size={18}
          className="animate-spin text-green-800"
          aria-label="Sorting products"
        />
      )}

    </div>
  );
}