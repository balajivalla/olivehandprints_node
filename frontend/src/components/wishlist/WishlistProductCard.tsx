"use client";

import Image from "next/image";

import Link from "next/link";

import {
  Package,
  Trash2,
} from "lucide-react";

import type {
  WishlistItem,
} from "@/types/wishlist";

import {
  formatPrice,
  getAvailableStock,
} from "@/lib/product-utils";

import {
  useWishlist,
} from "./WishlistProvider";

export default function WishlistProductCard({
  item,
}: {
  item: WishlistItem;
}) {
  const { removeItem, busy } =
    useWishlist();

  const product = item.product;

  const primaryImage =
    product.images.find(
      (image) =>
        image.isPrimary &&
        !image.variantId
    ) ??
    product.images.find(
      (image) => !image.variantId
    ) ??
    product.images[0];

  const activeVariants =
    product.variants.filter(
      (variant) => variant.isActive
    );

  const prices = activeVariants
    .map((variant) =>
      Number(variant.price)
    )
    .filter(
      (price) =>
        Number.isFinite(price) &&
        price >= 0
    );

  const lowestPrice =
    prices.length > 0
      ? Math.min(...prices)
      : null;

  const inStock =
    activeVariants.some(
      (variant) =>
        getAvailableStock(variant) > 0
    );

  async function handleRemove() {
    try {
      await removeItem(product.id);
    } catch {
      // Error displayed by page content
    }
  }

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white">

      <div className="relative flex aspect-square items-center justify-center bg-gray-100">

        {primaryImage ? (
          <Image
            src={primaryImage.imageUrl}
            alt={
              primaryImage.altText ||
              product.name
            }
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
            className="object-cover"
          />
        ) : (
          <Package
            size={56}
            className="text-gray-300"
          />
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleRemove}
          aria-label={`Remove ${product.name} from wishlist`}
          className="absolute right-3 top-3 z-10 rounded-full bg-white p-3 text-red-600 shadow disabled:opacity-50"
        >
          <Trash2 size={18} />
        </button>

      </div>

      <div className="p-5">

        <h2 className="mb-3 line-clamp-2 text-lg font-semibold">
          {product.name}
        </h2>

        {lowestPrice !== null && (
          <p className="font-bold">
            {activeVariants.length > 1
              ? "From "
              : ""}

            {formatPrice(lowestPrice)}
          </p>
        )}

        <p className="mt-2 text-sm text-gray-500">
          {!item.isAvailable
            ? "Product unavailable"
            : inStock
              ? "In Stock"
              : "Out of Stock"}
        </p>

        {item.isAvailable ? (
          <Link
            href={`/products/${encodeURIComponent(product.slug)}`}
            className="mt-5 block rounded-lg bg-green-800 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-green-900"
          >
            {inStock
              ? "Select Options"
              : "View Product"}
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="mt-5 w-full rounded-lg bg-gray-200 px-4 py-3 text-sm text-gray-500"
          >
            Currently Unavailable
          </button>
        )}

      </div>

    </article>
  );
}