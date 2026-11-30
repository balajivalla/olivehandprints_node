export interface CartAttribute {
  name: string;

  value: string;
}

export interface CartItem {
  id: string;

  productId: string;

  variantId: string;

  productName: string;

  productSlug: string;

  variantName: string | null;

  sku: string;

  imageUrl: string | null;

  attributes: CartAttribute[];

  quantity: number;

  unitPrice: string;

  lineTotal: string;

  availableStock: number;

  isAvailable: boolean;
}

export interface CartTotals {
  totalItems: number;

  totalQuantity: number;

  subtotal: string;

  hasUnavailableItems: boolean;
}

export interface Cart {
  id: string | null;

  items: CartItem[];

  totals: CartTotals;
}

export interface AddCartItemInput {
  productId: string;

  variantId: string;

  quantity: number;
}

export interface UpdateCartItemInput {
  quantity: number;
}

export interface CartResponse {
  success: boolean;

  message?: string;

  cart: Cart;
}

export interface CartContextValue {
  cart: Cart;

  loading: boolean;

  busy: boolean;

  error: string | null;

  refreshCart: () => Promise<void>;

  addItem: (
    data: AddCartItemInput
  ) => Promise<void>;

  updateItem: (
    itemId: string,
    quantity: number
  ) => Promise<void>;

  removeItem: (
    itemId: string
  ) => Promise<void>;

  clearCart: () => Promise<void>;
}