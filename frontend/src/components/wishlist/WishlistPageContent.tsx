"use client";

import {
  useWishlist,
} from "./WishlistProvider";

import WishlistGrid from "./WishlistGrid";

import WishlistSkeleton from "./WishlistSkeleton";

import EmptyWishlist from "./EmptyWishlist";

export default function WishlistPageContent() {
  const {
    wishlist,
    loading,
    busy,
    error,
    clearWishlist,
    refreshWishlist,
  } = useWishlist();

  async function handleClear() {
    const confirmed = window.confirm(
      "Remove all products from your wishlist?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await clearWishlist();
    } catch {
      // Error displayed below
    }
  }

  if (loading) {
    return <WishlistSkeleton />;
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
              void refreshWishlist()
            }
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {wishlist.items.length === 0 ? (
        error ? null : <EmptyWishlist />
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">

            <p className="text-gray-600">
              {wishlist.totalItems} saved
              products
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={handleClear}
              className="text-sm font-semibold text-red-600 disabled:opacity-50"
            >
              Clear Wishlist
            </button>

          </div>

          <WishlistGrid
            items={wishlist.items}
          />
        </>
      )}

    </div>
  );
}