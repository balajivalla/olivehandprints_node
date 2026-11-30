
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  parentId?: string | null;
  isActive: boolean;
  parent?: Category | null;
  children?: Category[];
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder: number;
  variantId?: string | null;
}

export interface Inventory {
  id: string;
  quantity: number;
  reservedQuantity: number;
}

export interface ProductAttribute {
  id: string;
  productId: string;
  name: string;
  values: ProductAttributeValue[];
}

export interface ProductAttributeValue {
  id: string;
  attributeId: string;
  value: string;

  attribute?: {
    id: string;
    name: string;
  };
}

export interface VariantAttributeValue {
  variantId: string;
  attributeValueId: string;
  attributeValue: ProductAttributeValue;
}

export interface ProductVariant {
  id: string;
  sku: string;
  variantName?: string | null;
  price: string | number;
  compareAtPrice?: string | number | null;
  isActive: boolean;

  inventory?: Inventory | null;
  images?: ProductImage[];
  attributeValues?: VariantAttributeValue[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  shortDescription?: string | null;
  brand?: string | null;

  status: "DRAFT" | "ACTIVE" | "ARCHIVED";

  isFeatured: boolean;
  categoryId: string;
  category?: Category;

  displayPrice?: string | number | null;

  images: ProductImage[];
  variants: ProductVariant[];
  attributes?: ProductAttribute[];
}

export interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductFilters {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  inStock?: boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export type ProductSort =
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "price_asc"
  | "price_desc";