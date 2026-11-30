
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import ProductPurchasePanel from "./ProductPurchasePanel";

import { getProductBySlug } from "@/lib/store-api";
import { buildProductUrl } from "@/lib/product-url";

interface ProductDetailsProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductDetails({
  params,
}: ProductDetailsProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-500"
      >
        <Link
          href="/"
          className="hover:text-green-800"
        >
          Home
        </Link>

        <ChevronRight size={14} />

        <Link
          href="/products"
          className="hover:text-green-800"
        >
          Products
        </Link>

        {product.category?.parent && (
          <>
            <ChevronRight size={14} />

            <Link
              href={buildProductUrl({
                categoryId:
                  product.category.parent.id,
              })}
              className="hover:text-green-800"
            >
              {product.category.parent.name}
            </Link>
          </>
        )}

        {product.category && (
          <>
            <ChevronRight size={14} />

            <Link
              href={buildProductUrl({
                categoryId: product.category.id,
              })}
              className="hover:text-green-800"
            >
              {product.category.name}
            </Link>
          </>
        )}

        <ChevronRight size={14} />

        <span className="font-medium text-gray-900">
          {product.name}
        </span>
      </nav>

      {/* Product Gallery and Purchase Information */}
      <ProductPurchasePanel
        key={product.id}
        product={product}
      />

      {/* Full Product Description */}
      <section className="mt-16 rounded-xl border border-gray-200 bg-white p-6 md:p-8">
        <h2 className="mb-6 text-2xl font-bold">
          Product Description
        </h2>

        {product.description ? (
          <p className="whitespace-pre-line leading-8 text-gray-700">
            {product.description}
          </p>
        ) : (
          <p className="text-gray-500">
            Product description is not available.
          </p>
        )}
      </section>

      {/* Product Information */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 md:p-8">
        <h2 className="mb-6 text-2xl font-bold">
          Product Information
        </h2>

        <dl className="divide-y divide-gray-200">
          <div className="grid grid-cols-2 gap-4 py-4">
            <dt className="font-medium text-gray-600">
              Product Name
            </dt>

            <dd>{product.name}</dd>
          </div>

          {product.brand && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <dt className="font-medium text-gray-600">
                Brand
              </dt>

              <dd>{product.brand}</dd>
            </div>
          )}

          {product.category && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <dt className="font-medium text-gray-600">
                Category
              </dt>

              <dd>{product.category.name}</dd>
            </div>
          )}

          {product.attributes?.map(
            (attribute) => (
              <div
                key={attribute.id}
                className="grid grid-cols-2 gap-4 py-4"
              >
                <dt className="font-medium text-gray-600">
                  {attribute.name}
                </dt>

                <dd>
                  {attribute.values
                    .map((value) => value.value)
                    .join(", ")}
                </dd>
              </div>
            )
          )}
        </dl>
      </section>
    </div>
  );
}