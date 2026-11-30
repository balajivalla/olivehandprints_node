
import type {
  ProductFilters,
  ProductSort,
} from "@/types/store";

const PRODUCT_SORT_OPTIONS: ProductSort[] = [
  "newest",
  "oldest",
  "name_asc",
  "name_desc",
  "price_asc",
  "price_desc",
];

export type ProductSearchParams = Record<
  string,
  string | string[] | undefined
>;

// Retrieve the first value from a URL parameter
function getParam(
  value: string | string[] | undefined
): string | undefined {
  return Array.isArray(value)
    ? value[0]
    : value;
}

// Convert URL parameter to a valid price
function parsePrice(
  value?: string
): number | undefined {
  if (!value?.trim()) {
    return undefined;
  }

  const price = Number(value);

  if (
    !Number.isFinite(price) ||
    price < 0 ||
    price > 99999999.99
  ) {
    return undefined;
  }

  return Math.round(price * 100) / 100;
}

// Convert URL parameter to a boolean
function parseBoolean(
  value?: string
): boolean | undefined {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return undefined;
}

// Validate a sorting option
function parseSort(
  value?: string
): ProductSort {
  return PRODUCT_SORT_OPTIONS.find(
    (option) => option === value
  ) ?? "newest";
}

// Parse and validate storefront URL parameters
export function parseProductFilters(
  params: ProductSearchParams
): ProductFilters {
  const search =
    getParam(params.search)
      ?.trim()
      .slice(0, 200) || undefined;

  const rawCategoryId =
    getParam(params.categoryId);

  const categoryId =
    rawCategoryId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      rawCategoryId
    )
      ? rawCategoryId
      : undefined;

  const minPrice = parsePrice(
    getParam(params.minPrice)
  );

  const maxPrice = parsePrice(
    getParam(params.maxPrice)
  );

  const requestedPage = Number(
    getParam(params.page) ?? 1
  );

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 100000
      ? requestedPage
      : 1;

  const requestedLimit = Number(
    getParam(params.limit) ?? 12
  );

  const limit =
    Number.isSafeInteger(requestedLimit) &&
    requestedLimit >= 1 &&
    requestedLimit <= 50
      ? requestedLimit
      : 12;

  return {
    search,
    categoryId,
    minPrice,
    maxPrice,
    featured: parseBoolean(
      getParam(params.featured)
    ),
    inStock: parseBoolean(
      getParam(params.inStock)
    ),
    sort: parseSort(
      getParam(params.sort)
    ),
    page,
    limit,
  };
}

// Generate query parameters for product requests
export function buildProductQuery(
  filters: ProductFilters = {}
): URLSearchParams {
  const query = new URLSearchParams();

  if (filters.search?.trim()) {
    query.set(
      "search",
      filters.search.trim()
    );
  }

  if (filters.categoryId) {
    query.set(
      "categoryId",
      filters.categoryId
    );
  }

  if (filters.minPrice !== undefined) {
    query.set(
      "minPrice",
      String(filters.minPrice)
    );
  }

  if (filters.maxPrice !== undefined) {
    query.set(
      "maxPrice",
      String(filters.maxPrice)
    );
  }

  if (filters.featured !== undefined) {
    query.set(
      "featured",
      String(filters.featured)
    );
  }

  if (filters.inStock !== undefined) {
    query.set(
      "inStock",
      String(filters.inStock)
    );
  }

  if (filters.sort) {
    query.set("sort", filters.sort);
  }

  if (filters.page !== undefined) {
    query.set(
      "page",
      String(filters.page)
    );
  }

  if (filters.limit !== undefined) {
    query.set(
      "limit",
      String(filters.limit)
    );
  }

  return query;
}

// Generate a storefront navigation URL
export function buildProductUrl(
  filters: ProductFilters = {}
): string {
  const query = buildProductQuery(filters);

  // Remove default values from browser URLs
  if (filters.page === 1) {
    query.delete("page");
  }

  if (filters.limit === 12) {
    query.delete("limit");
  }

  if (filters.sort === "newest") {
    query.delete("sort");
  }

  const queryString = query.toString();

  return queryString
    ? `/products?${queryString}`
    : "/products";
}