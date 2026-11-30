
import Link from "next/link";
import { PackageSearch } from "lucide-react";

interface EmptyProductsProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export default function EmptyProducts({
  title = "No products found",
  description = "Try a different search keyword or change your product filters.",
  actionLabel = "View All Products",
  actionHref = "/products",
}: EmptyProductsProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">

      <PackageSearch
        size={56}
        className="mx-auto mb-5 text-gray-300"
      />

      <h2 className="text-xl font-semibold text-gray-900">
        {title}
      </h2>

      <p className="mx-auto mt-3 max-w-md text-gray-500">
        {description}
      </p>

      <Link
        href={actionHref}
        className="mt-6 inline-block rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
      >
        {actionLabel}
      </Link>

    </div>
  );
}