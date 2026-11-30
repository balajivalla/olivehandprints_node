"use client";

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

import * as cartApi from "@/lib/cart-api";

import type {
  Cart,
  CartContextValue,
  AddCartItemInput,
} from "@/types/cart";

// =====================================
// 1. Default empty cart
// =====================================

const EMPTY_CART: Cart = {
  id: null,

  items: [],

  totals: {
    totalItems: 0,
    totalQuantity: 0,
    subtotal: "0.00",
    hasUnavailableItems: false,
  },
};

// =====================================
// 2. Create cart context
// =====================================

const CartContext =
  createContext<CartContextValue | null>(
    null
  );

// =====================================
// 3. Main cart provider
// =====================================

export default function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const customerId =
    user?.role === "CUSTOMER"
      ? user.id
      : null;

  return (
    <CartStateProvider
      key={customerId ?? "guest"}
      customerId={customerId}
      authLoading={authLoading}
    >
      {children}
    </CartStateProvider>
  );
}

// =====================================
// 4. Customer-specific cart state
// =====================================

function CartStateProvider({
  children,
  customerId,
  authLoading,
}: {
  children: ReactNode;
  customerId: string | null;
  authLoading: boolean;
}) {
  const [cart, setCart] =
    useState<Cart>(EMPTY_CART);

  const [loaded, setLoaded] =
    useState(false);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const operationLock = useRef(false);

  const requestVersion = useRef(0);

  // =====================================
  // 5. Initial cart loading
  // =====================================

  useEffect(() => {
    if (!customerId) {
      return;
    }

    let cancelled = false;

    const version =
      ++requestVersion.current;

    async function loadInitialCart() {
      try {
        const result =
          await cartApi.getCart();

        if (
          cancelled ||
          version !== requestVersion.current
        ) {
          return;
        }

        setCart(result);

        setError(null);
      } catch (error) {
        if (
          cancelled ||
          version !== requestVersion.current
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load cart."
        );
      } finally {
        if (
          !cancelled &&
          version === requestVersion.current
        ) {
          setLoaded(true);
        }
      }
    }

    // Schedule initial loading asynchronously
    void Promise.resolve().then(() => {
      if (!cancelled) {
        return loadInitialCart();
      }
    });

    // Cancel outdated initial requests
    return () => {
      cancelled = true;
    };
  }, [customerId]);

  // =====================================
  // 6. Refresh shopping cart
  // =====================================

  const refreshCart =
    useCallback(async () => {
      if (
        !customerId ||
        operationLock.current
      ) {
        return;
      }

      const version =
        ++requestVersion.current;

      try {
        const result =
          await cartApi.getCart();

        if (
          version ===
          requestVersion.current
        ) {
          setCart(result);

          setError(null);
        }
      } catch (error) {
        if (
          version ===
          requestVersion.current
        ) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load cart."
          );
        }
      } finally {
        if (
          version ===
          requestVersion.current
        ) {
          setLoaded(true);
        }
      }
    }, [customerId]);

  // =====================================
  // 7. Execute cart mutation
  // =====================================

  async function mutate(
    operation: () => Promise<Cart>
  ) {
    if (!customerId) {
      throw new Error(
        "Please login as a customer."
      );
    }

    if (operationLock.current) {
      throw new Error(
        "Please wait for the current cart update."
      );
    }

    operationLock.current = true;

    const version =
      ++requestVersion.current;

    setBusy(true);

    setError(null);

    try {
      const result = await operation();

      if (
        version === requestVersion.current
      ) {
        setCart(result);
      }
    } catch (error) {
      if (
        version === requestVersion.current
      ) {
        setError(
          error instanceof Error
            ? error.message
            : "Cart update failed."
        );
      }

      throw error;
    } finally {
      if (
        version === requestVersion.current
      ) {
        setLoaded(true);
      }

      operationLock.current = false;

      setBusy(false);
    }
  }

  // =====================================
  // 8. Cart context value
  // =====================================

  const value: CartContextValue = {
    cart,

    loading:
      authLoading ||
      Boolean(customerId && !loaded),

    busy,

    error,

    refreshCart,

    addItem: (
      data: AddCartItemInput
    ) =>
      mutate(() =>
        cartApi.addCartItem(data)
      ),

    updateItem: (
      itemId: string,
      quantity: number
    ) =>
      mutate(() =>
        cartApi.updateCartItem(
          itemId,
          quantity
        )
      ),

    removeItem: (itemId: string) =>
      mutate(() =>
        cartApi.removeCartItem(itemId)
      ),

    clearCart: () =>
      mutate(cartApi.clearCart),
  };

  // =====================================
  // 9. Return cart context provider
  // =====================================

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// =====================================
// 10. Custom useCart hook
// =====================================

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within CartProvider."
    );
  }

  return context;
}