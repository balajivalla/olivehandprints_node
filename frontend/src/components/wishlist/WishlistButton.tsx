"use client";

import { useState } from "react";

import {
  useRouter,
} from "next/navigation";

import {
  Heart,
  LoaderCircle,
} from "lucide-react";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

import {
  useWishlist,
} from "./WishlistProvider";

interface WishlistButtonProps {
  productId: string;
}

export default function WishlistButton({
  productId,
}: WishlistButtonProps) {
  const router = useRouter();

  const { user, loading } = useAuth();

  const {
    addItem,
    removeItem,
    isWishlisted,
    busy,
    loading: wishlistLoading,
  } = useWishlist();

  const [pending, setPending] =
    useState(false);

  const [error, setError] =
    useState("");

  const selected =
    isWishlisted(productId);

  async function handleClick() {
    setError("");

    if (!user) {
      router.push("/login");

      return;
    }

    if (user.role !== "CUSTOMER") {
      router.push("/access-denied");

      return;
    }

    setPending(true);

    try {
      if (selected) {
        await removeItem(productId);
      } else {
        await addItem(productId);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Wishlist update failed."
      );
    } finally {
      setPending(false);
    }
  }

  if (user?.role === "ADMIN") {
    return null;
  }

  return (
    <div>

      <button
        type="button"
        disabled={
          loading ||
          wishlistLoading ||
          pending ||
          busy
        }
        aria-pressed={selected}
        aria-label={
          selected
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
        title={
          selected
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
        onClick={handleClick}
        className={`flex items-center justify-center rounded-lg border p-3 transition disabled:opacity-50 ${
          selected
            ? "border-red-200 bg-red-50 text-red-600"
            : "border-gray-300 bg-white text-gray-600 hover:text-red-600"
        }`}
      >
        {pending ? (
          <LoaderCircle
            size={22}
            className="animate-spin"
          />
        ) : (
          <Heart
            size={22}
            fill={
              selected
                ? "currentColor"
                : "none"
            }
          />
        )}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}

    </div>
  );
}