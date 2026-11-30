"use client";

import { useCart } from "./CartProvider";

import CartItemList from "./CartItemList";

import CartSummary from "./CartSummary";

import CartSkeleton from "./CartSkeleton";

import EmptyCart from "./EmptyCart";

export default function CartPageContent() {
  const {
    cart,
    loading,
    busy,
    error,
    clearCart,
    refreshCart,
  } = useCart();

  async function handleClear() {
    const confirmed = window.confirm(
      "Remove all products from your cart?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await clearCart();
    } catch {
      // Error is displayed below
    }
  }

  if (loading) {
    return <CartSkeleton />;
  }

  return (
    <div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void refreshCart()
            }
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {cart.items.length === 0 ? (
        error ? null : <EmptyCart />
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between">

            <p className="text-gray-600">
              {cart.totals.totalQuantity}{" "}
              items in your cart
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={handleClear}
              className="text-sm font-semibold text-red-600 disabled:opacity-50"
            >
              Clear Cart
            </button>

          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[2fr_1fr]">

            <CartItemList
              items={cart.items}
            />

            <CartSummary
              totals={cart.totals}
            />

          </div>
        </>
      )}

    </div>
  );
}