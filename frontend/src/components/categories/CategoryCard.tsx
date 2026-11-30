
import Link from "next/link";
import { Tags } from "lucide-react";

import type { Category } from "@/types/store";

import {
  buildProductUrl,
} from "@/lib/product-url";

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({
  category,
}: CategoryCardProps) {
  return (
    <Link
      href={buildProductUrl({categoryId: category.id, })}
      className="group rounded-xl border border-gray-200 bg-white p-6 text-center transition hover:border-green-600 hover:shadow-md"
    >
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700">
        <Tags size={28} />
      </div>

      <h3 className="text-lg font-semibold group-hover:text-green-800">
        {category.name}
      </h3>

      {category.description && (
        <p className="mt-2 line-clamp-2 text-sm text-gray-500">
          {category.description}
        </p>
      )}

      {category.children && category.children.length > 0 && (
        <p className="mt-3 text-xs text-gray-400">
          {category.children.length} subcategories
        </p>
      )}
    </Link>
  );
}