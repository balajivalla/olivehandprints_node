"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

import {
  useWishlist,
} from "./WishlistProvider";

export default function WishlistIcon() {
  const { user, loading } = useAuth();

  const { wishlist } = useWishlist();

  if (
    loading ||
    user?.role === "ADMIN"
  ) {
    return null;
  }

  const count = wishlist.totalItems;

  return (
    <Link
      href={
        user ? "/wishlist" : "/login"
      }
      aria-label={`Wishlist, ${count} products`}
      className="relative inline-flex items-center justify-center p-2 hover:text-green-800"
    >
      <Heart size={24} />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-green-800 px-1 text-xs font-semibold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}