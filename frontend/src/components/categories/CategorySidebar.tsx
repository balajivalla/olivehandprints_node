
import Link from "next/link";

import {
  LayoutGrid,
  ChevronRight,
} from "lucide-react";

import type {
  Category,
  ProductFilters,
} from "@/types/store";

import {
  buildProductUrl,
} from "@/lib/product-url";

interface CategorySidebarProps {
  categories: Category[];

  filters: ProductFilters;
}

export default function CategorySidebar({
  categories,
  filters,
}: CategorySidebarProps) {
  const selectedCategoryId =
    filters.categoryId;

  // Preserve all filters when changing category
  function getCategoryUrl(
    categoryId?: string
  ) {
    return buildProductUrl({
      ...filters,
      categoryId,
      page: 1,
    });
  }

  function getLinkClass(
    isSelected: boolean
  ) {
    return `flex items-center justify-between
      gap-2 rounded-lg px-3 py-2.5 text-sm
      transition ${
        isSelected
          ? "bg-green-100 font-semibold text-green-900"
          : "text-gray-700 hover:bg-gray-100"
      }`;
  }

  return (
    <aside className="rounded-xl border border-gray-200 bg-white p-5">

      {/* Heading */}
      <div className="mb-5 flex items-center gap-2">

        <LayoutGrid
          size={20}
          className="text-green-800"
        />

        <h2 className="text-lg font-semibold">
          Categories
        </h2>

      </div>

      <nav
        aria-label="Product categories"
        className="space-y-2"
      >

        {/* All Products */}
        <Link
          href={getCategoryUrl()}
          className={getLinkClass(
            !selectedCategoryId
          )}
          aria-current={
            !selectedCategoryId
              ? "page"
              : undefined
          }
        >
          <span>All Products</span>

          <ChevronRight size={16} />
        </Link>

        {/* Parent Categories */}
        {categories.map((category) => {
          const isSelected =
            selectedCategoryId === category.id;

          const hasSelectedChild =
            category.children?.some(
              (child) =>
                child.id === selectedCategoryId
            ) ?? false;

          return (
            <div
              key={category.id}
              className="space-y-1"
            >

              <Link
                href={getCategoryUrl(
                  category.id
                )}
                className={getLinkClass(
                  isSelected ||
                  hasSelectedChild
                )}
                aria-current={
                  isSelected
                    ? "page"
                    : undefined
                }
              >
                <span>{category.name}</span>

                <ChevronRight size={16} />
              </Link>

              {/* Subcategories */}
              {(category.children?.length ?? 0) > 0 && (
                <div className="ml-4 space-y-1 border-l border-gray-200 pl-3">

                  {category.children?.map(
                    (child) => (
                      <Link
                        key={child.id}
                        href={getCategoryUrl(
                          child.id
                        )}
                        className={getLinkClass(
                          selectedCategoryId ===
                            child.id
                        )}
                        aria-current={
                          selectedCategoryId ===
                          child.id
                            ? "page"
                            : undefined
                        }
                      >
                        {child.name}
                      </Link>
                    )
                  )}

                </div>
              )}

            </div>
          );
        })}

        {categories.length === 0 && (
          <p className="px-3 py-2 text-sm text-gray-500">
            No categories available.
          </p>
        )}

      </nav>
    </aside>
  );
}