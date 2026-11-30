import type { Product } from "./store";

export interface WishlistItem {
  id: string;

  productId: string;

  createdAt: string;

  isAvailable: boolean;

  product: Product;
}

export interface Wishlist {
  id: string | null;

  items: WishlistItem[];

  totalItems: number;
}

export interface AddWishlistItemInput {
  productId: string;
}

export interface WishlistResponse {
  success: boolean;

  message?: string;

  wishlist: Wishlist;
}

export interface WishlistContextValue {
  wishlist: Wishlist;

  loading: boolean;

  busy: boolean;

  error: string | null;

  refreshWishlist: () => Promise<void>;

  addItem: (
    productId: string
  ) => Promise<void>;

  removeItem: (
    productId: string
  ) => Promise<void>;

  clearWishlist: () => Promise<void>;

  isWishlisted: (
    productId: string
  ) => boolean;
}