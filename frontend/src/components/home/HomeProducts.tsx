
import Link from "next/link";

import {
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";

import {
  getFeaturedProducts,
  getNewArrivals,
} from "@/lib/store-api";

import {
  buildProductUrl,
} from "@/lib/product-url";

interface HomeProductsProps {
  type?: "featured" | "latest";
  limit?: number;
}

export default async function HomeProducts({
  type = "latest",
  limit = 8,
}: HomeProductsProps) {
  const isFeatured =
    type === "featured";

  const { products } = isFeatured
    ? await getFeaturedProducts(limit)
    : await getNewArrivals(limit);

  const title = isFeatured
    ? "Featured Products"
    : "New Arrivals";

  const description = isFeatured
    ? "Explore our specially selected products."
    : "Discover the latest additions to our collection.";

  const viewAllUrl = buildProductUrl(
    isFeatured
      ? {
          featured: true,
          sort: "newest",
        }
      : {
          sort: "newest",
        }
  );

  return (
    <section
      className={`px-6 py-16 ${
        isFeatured
          ? "bg-gray-50"
          : "bg-white"
      }`}
    >
      <div className="mx-auto max-w-7xl">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-3xl font-bold">
              {title}
            </h2>

            <p className="mt-2 text-gray-600">
              {description}
            </p>
          </div>

          <Link
            href={viewAllUrl}
            className="inline-flex items-center gap-2 font-semibold text-green-800 hover:underline"
          >
            View All
            <ArrowRight size={18} />
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-100 bg-white p-12 text-center">

            <ShoppingBag
              size={48}
              className="mx-auto mb-4 text-gray-300"
            />

            <h3 className="text-xl font-semibold">
              {isFeatured
                ? "No featured products available"
                : "No products available"}
            </h3>

            <p className="mt-2 text-gray-500">
              Products will appear here once
              they are published.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}