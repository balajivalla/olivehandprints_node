import Link from "next/link";

import type {
  CartTotals,
} from "@/types/cart";

import {
  formatPrice,
} from "@/lib/product-utils";

export default function CartSummary({
  totals,
}: {
  totals: CartTotals;
}) {
  return (
    <aside className="h-fit rounded-xl border border-gray-200 bg-white p-6">

      <h2 className="mb-6 text-xl font-bold">
        Order Summary
      </h2>

      <div className="space-y-4">

        <div className="flex justify-between text-sm">
          <span>Product variants</span>

          <span>{totals.totalItems}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span>Total quantity</span>

          <span>{totals.totalQuantity}</span>
        </div>

        <div className="flex justify-between text-sm">
          <span>Subtotal</span>

          <span>
            {formatPrice(totals.subtotal)}
          </span>
        </div>

        <div className="flex justify-between gap-3 text-sm">
          <span>Shipping</span>

          <span className="text-gray-500">
            At checkout
          </span>
        </div>

        <hr className="border-gray-200" />

        <div className="flex justify-between text-xl font-bold">
          <span>Subtotal</span>

          <span>
            {formatPrice(totals.subtotal)}
          </span>
        </div>

      </div>

      {totals.hasUnavailableItems && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Update or remove unavailable items
          before checkout. Unavailable items
          are excluded from the subtotal.
        </p>
      )}

      <button
        type="button"
        disabled
        className="mt-6 w-full cursor-not-allowed rounded-lg bg-gray-400 px-5 py-3 font-semibold text-white"
      >
        Proceed to Checkout
      </button>

      <p className="mt-2 text-center text-xs text-gray-500">
        Checkout will be enabled in Phase 9.
      </p>

      <Link
        href="/products"
        className="mt-5 block text-center text-sm font-semibold text-green-800 hover:underline"
      >
        Continue Shopping
      </Link>

    </aside>
  );
}