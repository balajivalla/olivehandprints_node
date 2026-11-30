import {
  commerceRequest,
} from "./commerce-api";

import type {
  CartResponse,
  AddCartItemInput,
} from "@/types/cart";

const BASE_URL = "/api/cart";

export async function getCart() {
  const response =
    await commerceRequest<CartResponse>(
      BASE_URL
    );

  return response.cart;
}

export async function addCartItem(
  data: AddCartItemInput
) {
  const response =
    await commerceRequest<CartResponse>(
      `${BASE_URL}/items`,
      {
        method: "POST",

        body: JSON.stringify(data),
      }
    );

  return response.cart;
}

export async function updateCartItem(
  itemId: string,
  quantity: number
) {
  const response =
    await commerceRequest<CartResponse>(
      `${BASE_URL}/items/${encodeURIComponent(itemId)}`,
      {
        method: "PATCH",

        body: JSON.stringify({
          quantity,
        }),
      }
    );

  return response.cart;
}

export async function removeCartItem(
  itemId: string
) {
  const response =
    await commerceRequest<CartResponse>(
      `${BASE_URL}/items/${encodeURIComponent(itemId)}`,
      {
        method: "DELETE",
      }
    );

  return response.cart;
}

export async function clearCart() {
  const response =
    await commerceRequest<CartResponse>(
      BASE_URL,
      {
        method: "DELETE",
      }
    );

  return response.cart;
}