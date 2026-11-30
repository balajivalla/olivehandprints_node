
import type { Metadata } from "next";

import Link from "next/link";

import { Suspense } from "react";

import { ChevronRight } from "lucide-react";

import ProductListing from "@/components/products/ProductListing";

import ProductListingSkeleton from "@/components/products/ProductListingSkeleton";

import type {
  ProductSearchParams,
} from "@/lib/product-url";

export const metadata: Metadata = {
  title: "Products",

  description:
    "Explore the Olive Handprints product collection.",
};

interface ProductsPageProps {
  searchParams: Promise<ProductSearchParams>;
}

export default function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">

      <div className="mx-auto max-w-7xl">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-sm text-gray-500"
        >
          <Link
            href="/"
            className="hover:text-green-800"
          >
            Home
          </Link>

          <ChevronRight size={16} />

          <span
            aria-current="page"
            className="font-medium text-gray-900"
          >
            Products
          </span>
        </nav>

        {/* Page Heading */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Our Products
          </h1>

          <p className="mt-3 text-gray-600">
            Explore our collection and discover
            products that suit your preferences.
          </p>

        </div>

        {/* Product Listing */}
        <Suspense
          fallback={<ProductListingSkeleton />}
        >
          <ProductListing
            searchParams={searchParams}
          />
        </Suspense>

      </div>
    </main>
  );
}