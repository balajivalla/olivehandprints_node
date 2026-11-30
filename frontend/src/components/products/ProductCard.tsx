import WishlistButton from "@/components/wishlist/WishlistButton";

import Image from "next/image";
import Link from "next/link";

import { Package } from "lucide-react";

import type { Product } from "@/types/store";

import {
  formatPrice,
  getAvailableStock,
  getDiscountPercentage,
} from "@/lib/product-utils";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  // =====================================
  // 1. Retrieve product image
  // =====================================

  const primaryImage =
    product.images.find(
      (image) =>
        image.isPrimary && !image.variantId
    ) ??
    product.images.find(
      (image) => !image.variantId
    ) ??
    product.images[0];

  // =====================================
  // 2. Retrieve active variants
  // =====================================

  const activeVariants =
    product.variants.filter(
      (variant) => variant.isActive
    );

  const pricedVariants =
    activeVariants.filter(
      (variant) =>
        Number.isFinite(
          Number(variant.price)
        ) &&
        Number(variant.price) >= 0
    );

  // =====================================
  // 3. Calculate display price
  // =====================================

  const fallbackPrice =
    pricedVariants.length > 0
      ? Math.min(
          ...pricedVariants.map(
            (variant) => Number(variant.price)
          )
        )
      : null;

  const lowestPrice =
    product.displayPrice === undefined
      ? fallbackPrice
      : product.displayPrice === null
        ? null
        : Number(product.displayPrice);

  const hasValidPrice =
    lowestPrice !== null &&
    Number.isFinite(lowestPrice) &&
    lowestPrice >= 0;

  // =====================================
  // 4. Calculate discount
  // =====================================

  const matchingVariants =
    pricedVariants.filter(
      (variant) =>
        Number(variant.price) === lowestPrice
    );

  // Avoid advertising a variant-specific
  // discount when multiple variants exist.
  const displayVariant =
    activeVariants.length === 1
      ? matchingVariants[0]
      : undefined;

  const compareAtPrice =
    displayVariant?.compareAtPrice != null
      ? Number(displayVariant.compareAtPrice)
      : null;

  const discount =
    hasValidPrice &&
    lowestPrice !== null &&
    compareAtPrice !== null
      ? getDiscountPercentage(
          lowestPrice,
          compareAtPrice
        )
      : 0;

  // =====================================
  // 5. Calculate stock availability
  // =====================================

  const isInStock = activeVariants.some(
    (variant) =>
      getAvailableStock(variant) > 0
  );

  const productUrl =
    `/products/${encodeURIComponent(product.slug)}`;

  // =====================================
  // 6. Render product card
  // =====================================

  return (
    <article className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-lg">

      {/* Product Image */}
      <Link
        href={productUrl}
        className="relative block"
      >
        <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-gray-100">

          {primaryImage ? (
            <Image
              src={primaryImage.imageUrl}
              alt={
                primaryImage.altText ||
                product.name
              }
              fill
              sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <Package
              size={56}
              className="text-gray-300"
            />
          )}

        </div>

        {/* Featured Badge */}
        {product.isFeatured && (
          <span className="absolute left-3 top-3 z-10 rounded-md bg-green-800 px-3 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}

        {/* Discount Badge */}
        {discount > 0 && (
          <span className="absolute right-3 top-3 z-10 rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white">
            {discount}% OFF
          </span>
        )}

      </Link>

      {/* Product Information */}
      <div className="p-5">

        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-green-700">
          {product.category?.name ??
            "Products"}
        </p>

        <Link href={productUrl}>
          <h3 className="mb-3 line-clamp-2 text-lg font-semibold text-gray-900 group-hover:text-green-800">
            {product.name}
          </h3>
        </Link>

        {/* Product Price */}
        {hasValidPrice &&
        lowestPrice !== null ? (
          <div className="flex flex-wrap items-center gap-2">

            <p className="text-xl font-bold text-gray-900">

              {activeVariants.length > 1
                ? "From "
                : ""}

              {formatPrice(lowestPrice)}

            </p>

            {discount > 0 &&
              compareAtPrice !== null && (
                <span className="text-sm text-gray-400 line-through">
                  {formatPrice(compareAtPrice)}
                </span>
              )}

          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Price not available
          </p>
        )}

        {/* Stock Status */}
        <p
          className={`mt-2 text-sm font-medium ${
            isInStock
              ? "text-green-700"
              : "text-red-600"
          }`}
        >
          {isInStock
            ? "In Stock"
            : "Out of Stock"}
        </p>

        {/* Short Description */}
        {product.shortDescription && (
          <p className="mt-3 line-clamp-2 text-sm text-gray-500">
            {product.shortDescription}
          </p>
        )}

        {/* Product Details Link */}
        <div className="mt-5 flex items-start gap-3">

          <Link
            href={productUrl}
            className="flex-1 rounded-lg border border-green-800 px-4 py-2.5 text-center text-sm font-semibold text-green-800 transition hover:bg-green-800 hover:text-white"
          >
            View Product
          </Link>

          <WishlistButton
            productId={product.id}
          />

        </div>

      </div>
    </article>
  );
}