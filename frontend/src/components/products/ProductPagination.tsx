
import Link from "next/link";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  ProductFilters,
} from "@/types/store";

import {
  buildProductUrl,
} from "@/lib/product-url";

interface ProductPaginationProps {
  currentPage: number;

  totalPages: number;

  filters: ProductFilters;
}

export default function ProductPagination({
  currentPage,
  totalPages,
  filters,
}: ProductPaginationProps) {
  // Match the maximum supported API page.
  const navigablePages = Math.min(
    totalPages,
    100000
  );

  // Hide pagination for single-page results
  if (navigablePages <= 1) {
    return null;
  }

  // Show two pages before and after
  // the currently selected page.
  const startPage = Math.max(
    1,
    currentPage - 2
  );

  const endPage = Math.min(
    navigablePages,
    currentPage + 2
  );

  const pages = Array.from(
    {
      length: Math.max(
        0,
        endPage - startPage + 1
      ),
    },

    (_, index) => startPage + index
  );

  // Preserve all filters during navigation
  function getPageUrl(
    page: number
  ) {
    return buildProductUrl({
      ...filters,

      page,
    });
  }

  return (
    <nav
      aria-label="Product pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >

      {/* Previous Page */}
      {currentPage > 1 ? (
        <Link
          href={getPageUrl(
            currentPage - 1
          )}
          aria-label="Previous page"
          className="rounded-lg border border-gray-300 bg-white p-2 hover:bg-gray-100"
        >
          <ChevronLeft size={20} />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          aria-label="Previous page unavailable"
          className="rounded-lg border border-gray-200 p-2 text-gray-300"
        >
          <ChevronLeft size={20} />
        </span>
      )}

      {/* First Page */}
      {startPage > 1 && (
        <>
          <Link
            href={getPageUrl(1)}
            aria-label="Page 1"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 hover:bg-gray-100"
          >
            1
          </Link>

          {startPage > 2 && (
            <span className="px-1">
              ...
            </span>
          )}
        </>
      )}

      {/* Page Numbers */}
      {pages.map((page) => (
        <Link
          key={page}
          href={getPageUrl(page)}
          aria-label={`Page ${page}`}
          aria-current={
            page === currentPage
              ? "page"
              : undefined
          }
          className={`rounded-lg border px-4 py-2 text-sm font-medium ${
            page === currentPage
              ? "border-green-800 bg-green-800 text-white"
              : "border-gray-300 bg-white hover:bg-gray-100"
          }`}
        >
          {page}
        </Link>
      ))}

      {/* Last Page */}
      {endPage < navigablePages && (
        <>
          {endPage < navigablePages - 1 && (
            <span className="px-1">
              ...
            </span>
          )}

          <Link
            href={getPageUrl(navigablePages)}
            aria-label={`Page ${navigablePages}`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 hover:bg-gray-100"
          >
            {navigablePages}
          </Link>
        </>
      )}

      {/* Next Page */}
      {currentPage < navigablePages ? (
        <Link
          href={getPageUrl(
            currentPage + 1
          )}
          aria-label="Next page"
          className="rounded-lg border border-gray-300 bg-white p-2 hover:bg-gray-100"
        >
          <ChevronRight size={20} />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          aria-label="Next page unavailable"
          className="rounded-lg border border-gray-200 p-2 text-gray-300"
        >
          <ChevronRight size={20} />
        </span>
      )}

    </nav>
  );
}