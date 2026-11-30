import type { Metadata } from "next";

import CustomerGuard from "@/components/auth/CustomerGuard";

import WishlistPageContent from "@/components/wishlist/WishlistPageContent";

export const metadata: Metadata = {
  title: "My Wishlist",

  robots: {
    index: false,
    follow: false,
  },
};

export default function WishlistPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      <h1 className="mb-8 text-3xl font-bold">
        My Wishlist
      </h1>

      <CustomerGuard>
        <WishlistPageContent />
      </CustomerGuard>

    </main>
  );
}