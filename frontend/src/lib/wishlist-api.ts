import {
  commerceRequest,
} from "./commerce-api";

import type {
  WishlistResponse,
} from "@/types/wishlist";

const BASE_URL = "/api/wishlist";

export async function getWishlist() {
  const response =
    await commerceRequest<WishlistResponse>(
      BASE_URL
    );

  return response.wishlist;
}

export async function addWishlistItem(
  productId: string
) {
  const response =
    await commerceRequest<WishlistResponse>(
      `${BASE_URL}/items`,
      {
        method: "POST",

        body: JSON.stringify({
          productId,
        }),
      }
    );

  return response.wishlist;
}

export async function removeWishlistItem(
  productId: string
) {
  const response =
    await commerceRequest<WishlistResponse>(
      `${BASE_URL}/items/${encodeURIComponent(productId)}`,
      {
        method: "DELETE",
      }
    );

  return response.wishlist;
}

export async function clearWishlist() {
  const response =
    await commerceRequest<WishlistResponse>(
      BASE_URL,
      {
        method: "DELETE",
      }
    );

  return response.wishlist;
}