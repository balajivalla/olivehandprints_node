import Link from "next/link";

import { Heart } from "lucide-react";

export default function EmptyWishlist() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">

      <Heart
        size={64}
        className="mx-auto mb-5 text-gray-300"
      />

      <h2 className="mb-3 text-2xl font-semibold">
        Your wishlist is empty
      </h2>

      <p className="mb-6 text-gray-500">
        Save your favourite products
        and find them here later.
      </p>

      <Link
        href="/products"
        className="inline-block rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
      >
        Explore Products
      </Link>

    </div>
  );
}