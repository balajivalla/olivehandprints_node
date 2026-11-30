import type { Metadata } from "next";

import CustomerGuard from "@/components/auth/CustomerGuard";

import CartPageContent from "@/components/cart/CartPageContent";

export const metadata: Metadata = {
  title: "Shopping Cart",

  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Shopping Cart
      </h1>

      <CustomerGuard>
        <CartPageContent />
      </CustomerGuard>
    </main>
  );
}