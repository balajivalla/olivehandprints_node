
import "server-only";

import { cache } from "react";

import type {
  Category,
  Product,
  ProductFilters,
  PaginatedProducts,
} from "@/types/store";

import {
  buildProductQuery,
} from "@/lib/product-url";

// Backend API URL
const API_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL;

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

interface ProductApiResult {
  products: Product[];

  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };

  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

// Generate backend API URL
function getApiUrl(
  endpoint: string
): string {
  if (!API_URL) {
    throw new Error(
      "Backend API URL is not configured"
    );
  }

  const baseUrl = API_URL.replace(
    /\/+$/,
    ""
  );

  const path = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  return `${baseUrl}${path}`;
}

// Generic server-side API request
async function fetchFromApi<T>(
  endpoint: string
): Promise<T> {
  const response = await fetch(
    getApiUrl(endpoint),
    {
      cache: "no-store",

      headers: {
        Accept: "application/json",
      },
    }
  );

  const result = await response
    .json()
    .catch(() => null) as
      | (ApiEnvelope<T> & T)
      | null;

  if (
    !response.ok ||
    !result ||
    result.success === false
  ) {
    throw new Error(
      result?.message ||
      `API request failed: ${response.status}`
    );
  }

  return result.data !== undefined
    ? result.data
    : result;
}

// ======================================
// Retrieve categories
// ======================================

export const getCategories = cache(
  async (): Promise<Category[]> => {
    const result = await fetchFromApi<
      Category[] | {
        categories: Category[];
      }
    >("/categories");

    if (Array.isArray(result)) {
      return result;
    }

    if (Array.isArray(result.categories)) {
      return result.categories;
    }

    throw new Error(
      "Invalid categories API response"
    );
  }
);

// ======================================
// Retrieve filtered products
// ======================================

export async function getProducts(
  page = 1,
  limit = 8,
  filters: ProductFilters = {}
): Promise<PaginatedProducts> {
  // Reuse existing product-url.ts utility
  const query = buildProductQuery({
    ...filters,
    page,
    limit,
  });

  const result = await fetchFromApi<
    ProductApiResult
  >(`/products?${query.toString()}`);

  if (!Array.isArray(result.products)) {
    throw new Error(
      "Invalid products API response"
    );
  }

  // Support nested and flat pagination
  const pagination =
    result.pagination ?? result;

  if (
    typeof pagination.total !== "number" ||
    typeof pagination.totalPages !== "number"
  ) {
    throw new Error(
      "Product pagination information is missing"
    );
  }

  return {
    products: result.products,

    total: pagination.total,

    page: pagination.page ?? page,

    limit: pagination.limit ?? limit,

    totalPages: pagination.totalPages,
  };
}

// ======================================
// Retrieve featured products
// ======================================

export async function getFeaturedProducts(
  limit = 8
): Promise<PaginatedProducts> {
  return getProducts(1, limit, {
    featured: true,
    sort: "newest",
  });
}

// ======================================
// Retrieve new arrivals
// ======================================

export async function getNewArrivals(
  limit = 8
): Promise<PaginatedProducts> {
  return getProducts(1, limit, {
    sort: "newest",
  });
}

// ======================================
// Retrieve product by slug
// ======================================

export const getProductBySlug = cache(
  async (
    slug: string
  ): Promise<Product | null> => {
    const response = await fetch(
      getApiUrl(
        `/products/slug/${encodeURIComponent(slug)}`
      ),
      {
        cache: "no-store",

        headers: {
          Accept: "application/json",
        },
      }
    );

    if (response.status === 404) {
      return null;
    }

    const result = await response
      .json()
      .catch(() => null) as
        | ApiEnvelope<Product>
        | null;

    if (
      !response.ok ||
      !result ||
      result.success === false
    ) {
      throw new Error(
        result?.message ||
        "Failed to retrieve product"
      );
    }

    if (!result.data) {
      throw new Error(
        "Invalid product detail API response"
      );
    }

    return result.data;
  }
);