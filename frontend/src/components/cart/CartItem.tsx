"use client";

import Image from "next/image";

import Link from "next/link";

import {
  Package,
  Trash2,
} from "lucide-react";

import {
  formatPrice,
} from "@/lib/product-utils";

import type {
  CartItem as CartItemType,
} from "@/types/cart";

import { useCart } from "./CartProvider";

import CartQuantity from "./CartQuantity";

export default function CartItem({
  item,
}: {
  item: CartItemType;
}) {
  const {
    updateItem,
    removeItem,
    busy,
  } = useCart();

  async function handleQuantity(
    quantity: number
  ) {
    try {
      await updateItem(
        item.id,
        quantity
      );
    } catch {
      // Error displayed by CartPageContent
    }
  }

  async function handleRemove() {
    try {
      await removeItem(item.id);
    } catch {
      // Error displayed by CartPageContent
    }
  }

  return (
    <article className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row">

      <Link
        href={`/products/${encodeURIComponent(item.productSlug)}`}
        className="relative flex aspect-square w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100"
      >
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.productName}
            fill
            sizes="112px"
            className="object-cover"
          />
        ) : (
          <Package
            size={40}
            className="text-gray-300"
          />
        )}
      </Link>

      <div className="min-w-0 flex-1">

        <Link
          href={`/products/${encodeURIComponent(item.productSlug)}`}
          className="font-semibold hover:text-green-800"
        >
          {item.productName}
        </Link>

        {item.variantName && (
          <p className="mt-1 text-sm text-gray-500">
            {item.variantName}
          </p>
        )}

        {item.attributes.map(
          (attribute, index) => (
            <p
              key={`${attribute.name}-${index}`}
              className="text-sm text-gray-500"
            >
              {attribute.name}:{" "}
              {attribute.value}
            </p>
          )
        )}

        <p className="mt-1 text-xs text-gray-500">
          SKU: {item.sku}
        </p>

        <p className="mt-3 font-semibold">
          {formatPrice(item.unitPrice)}
        </p>

        {!item.isAvailable && (
          <p className="mt-2 text-sm text-red-600">
            This item or requested quantity
            is currently unavailable.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-4">

          <CartQuantity
            quantity={item.quantity}
            maxQuantity={item.availableStock}
            disabled={busy}
            onChange={handleQuantity}
          />

          <button
            type="button"
            disabled={busy}
            onClick={handleRemove}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
          >
            <Trash2 size={16} />

            Remove
          </button>

        </div>
      </div>

      <div className="font-bold sm:text-right">
        {formatPrice(item.lineTotal)}
      </div>

    </article>
  );
}