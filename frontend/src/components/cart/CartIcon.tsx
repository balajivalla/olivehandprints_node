"use client";

import Link from "next/link";

import {
  ShoppingCart,
} from "lucide-react";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

import {
  useCart,
} from "./CartProvider";

export default function CartIcon() {
  const { user, loading } = useAuth();

  const { cart } = useCart();

  if (
    loading ||
    user?.role === "ADMIN"
  ) {
    return null;
  }

  const count =
    cart.totals.totalQuantity;

  return (
    <Link
      href={user ? "/cart" : "/login"}
      aria-label={`Shopping cart, ${count} items`}
      className="relative inline-flex items-center justify-center p-2 hover:text-green-800"
    >
      <ShoppingCart size={24} />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-green-800 px-1 text-xs font-semibold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}