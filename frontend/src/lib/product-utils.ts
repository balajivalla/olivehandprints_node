
import type {
  Product,
  ProductImage,
  ProductVariant,
} from "@/types/store";

// Format price in Indian Rupees
export function formatPrice(
  value: string | number
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(value));
}

// Calculate discount percentage
export function getDiscountPercentage(
  price: string | number,
  compareAtPrice?: string | number | null
): number {
  const currentPrice = Number(price);
  const originalPrice = Number(compareAtPrice ?? 0);

  if (
    !Number.isFinite(currentPrice) ||
    !Number.isFinite(originalPrice) ||
    originalPrice <= currentPrice ||
    originalPrice <= 0
  ) {
    return 0;
  }

  return Math.round(
    ((originalPrice - currentPrice) /
      originalPrice) *
      100
  );
}

// Calculate available inventory
export function getAvailableStock(
  variant?: ProductVariant | null
): number {
  if (!variant?.inventory || !variant.isActive) {
    return 0;
  }

  return Math.max(
    0,
    variant.inventory.quantity -
      variant.inventory.reservedQuantity
  );
}

// Retrieve selected attribute values
// from an existing product variant
export function getVariantSelections(
  variant?: ProductVariant | null
): Record<string, string> {
  const selections: Record<string, string> = {};

  variant?.attributeValues?.forEach((item) => {
    selections[item.attributeValue.attributeId] =
      item.attributeValueId;
  });

  return selections;
}

// Find a variant matching all selected attributes
export function findMatchingVariant(
  variants: ProductVariant[],
  selections: Record<string, string>
): ProductVariant | undefined {
  const selectedValues = Object.entries(selections);

  return variants.find((variant) => {
    if (!variant.isActive) {
      return false;
    }

    const variantSelections =
      getVariantSelections(variant);

    if (
      Object.keys(variantSelections).length !==
      selectedValues.length
    ) {
      return false;
    }

    return selectedValues.every(
      ([attributeId, valueId]) =>
        variantSelections[attributeId] === valueId
    );
  });
}


// Retrieve active product variants
export function getActiveVariants(
  product: Product
): ProductVariant[] {
  return (product.variants ?? []).filter(
    (variant) => variant.isActive
  );
}

// Retrieve the lowest-priced active variant
export function getLowestPriceVariant(
  product: Product
): ProductVariant | undefined {
  const variants = getActiveVariants(product)
    .filter(
      (variant) =>
        Number.isFinite(Number(variant.price)) &&
        Number(variant.price) >= 0
    );

  return variants.reduce<
    ProductVariant | undefined
  >((lowest, variant) => {
    if (
      !lowest ||
      Number(variant.price) <
        Number(lowest.price)
    ) {
      return variant;
    }

    return lowest;
  }, undefined);
}

// Retrieve the product price range
export function getProductPriceRange(
  product: Product
): {
  min: number;
  max: number;
} | null {
  const prices = getActiveVariants(product)
    .map((variant) => Number(variant.price))
    .filter(
      (price) =>
        Number.isFinite(price) &&
        price >= 0
    );

  if (prices.length === 0) {
    return null;
  }

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

// Check whether a product is in stock
export function isProductInStock(
  product: Product
): boolean {
  return getActiveVariants(product).some(
    (variant) =>
      getAvailableStock(variant) > 0
  );
}

// Retrieve the primary product image
export function getPrimaryProductImage(
  product: Product
): ProductImage | undefined {
  const images = [
    ...(product.images ?? []),
  ].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const generalImages = images.filter(
    (image) => !image.variantId
  );

  return (
    generalImages.find(
      (image) => image.isPrimary
    ) ??
    generalImages[0] ??
    images.find(
      (image) => image.isPrimary
    ) ??
    images[0]
  );
}



export function getVariantsByAttributeValue(
  variants: ProductVariant[],
  attributeId: string,
  attributeValueId: string
): ProductVariant[] {
  return variants.filter((variant) => {
    if (!variant.isActive) {
      return false;
    }

    const selections =
      getVariantSelections(variant);

    return (
      selections[attributeId] ===
      attributeValueId
    );
  });
}