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

import * as wishlistApi from "@/lib/wishlist-api";

import type {
  Wishlist,
  WishlistContextValue,
} from "@/types/wishlist";

// =====================================
// 1. Default empty wishlist
// =====================================

const EMPTY_WISHLIST: Wishlist = {
  id: null,

  items: [],

  totalItems: 0,
};

// =====================================
// 2. Create wishlist context
// =====================================

const WishlistContext =
  createContext<WishlistContextValue | null>(
    null
  );

// =====================================
// 3. Main wishlist provider
// =====================================

export default function WishlistProvider({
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
    <WishlistStateProvider
      key={customerId ?? "guest"}
      customerId={customerId}
      authLoading={authLoading}
    >
      {children}
    </WishlistStateProvider>
  );
}

// =====================================
// 4. Customer-specific wishlist state
// =====================================

function WishlistStateProvider({
  children,
  customerId,
  authLoading,
}: {
  children: ReactNode;
  customerId: string | null;
  authLoading: boolean;
}) {
  const [wishlist, setWishlist] =
    useState<Wishlist>(EMPTY_WISHLIST);

  const [loaded, setLoaded] =
    useState(false);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const operationLock = useRef(false);

  const requestVersion = useRef(0);

  // =====================================
  // 5. Initial wishlist loading
  // =====================================

  useEffect(() => {
    if (!customerId) {
      return;
    }

    let cancelled = false;

    const version =
      ++requestVersion.current;

    async function loadInitialWishlist() {
      try {
        const result =
          await wishlistApi.getWishlist();

        if (
          cancelled ||
          version !== requestVersion.current
        ) {
          return;
        }

        setWishlist(result);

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
            : "Unable to load wishlist."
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
        return loadInitialWishlist();
      }
    });

    // Cancel outdated initial requests
    return () => {
      cancelled = true;
    };
  }, [customerId]);

  // =====================================
  // 6. Refresh wishlist
  // =====================================

  const refreshWishlist =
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
          await wishlistApi.getWishlist();

        if (
          version ===
          requestVersion.current
        ) {
          setWishlist(result);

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
              : "Unable to load wishlist."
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
  // 7. Execute wishlist mutation
  // =====================================

  async function mutate(
    operation: () => Promise<Wishlist>
  ) {
    if (!customerId) {
      throw new Error(
        "Please login as a customer."
      );
    }

    if (operationLock.current) {
      throw new Error(
        "Please wait for the current wishlist update."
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
        setWishlist(result);
      }
    } catch (error) {
      if (
        version === requestVersion.current
      ) {
        setError(
          error instanceof Error
            ? error.message
            : "Wishlist update failed."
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
  // 8. Wishlist context value
  // =====================================

  const value: WishlistContextValue = {
    wishlist,

    loading:
      authLoading ||
      Boolean(customerId && !loaded),

    busy,

    error,

    refreshWishlist,

    addItem: (productId: string) =>
      mutate(() =>
        wishlistApi.addWishlistItem(
          productId
        )
      ),

    removeItem: (productId: string) =>
      mutate(() =>
        wishlistApi.removeWishlistItem(
          productId
        )
      ),

    clearWishlist: () =>
      mutate(wishlistApi.clearWishlist),

    isWishlisted: (productId: string) =>
      wishlist.items.some(
        (item) =>
          item.productId === productId
      ),
  };

  // =====================================
  // 9. Return wishlist context provider
  // =====================================

  return (
    <WishlistContext.Provider
      value={value}
    >
      {children}
    </WishlistContext.Provider>
  );
}

// =====================================
// 10. Custom useWishlist hook
// =====================================

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used within WishlistProvider."
    );
  }

  return context;
}