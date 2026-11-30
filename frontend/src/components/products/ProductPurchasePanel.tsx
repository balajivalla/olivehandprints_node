
"use client";


import { useRouter } from "next/navigation";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

import {
  useCart,
} from "@/components/cart/CartProvider";

import WishlistButton from "@/components/wishlist/WishlistButton";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { ShoppingCart } from "lucide-react";

import ProductGallery from "./ProductGallery";
import ProductVariantSelector from "./ProductVariantSelector";
import ProductQuantity from "./ProductQuantity";

import type {
  Product,
  ProductVariant,
} from "@/types/store";

import {
  formatPrice,
  getDiscountPercentage,
  getAvailableStock,
  getVariantSelections,
  findMatchingVariant,
  getVariantsByAttributeValue,
} from "@/lib/product-utils";

interface ProductPurchasePanelProps {
  product: Product;
}

export default function ProductPurchasePanel({
  product,
}: ProductPurchasePanelProps) {
  const router = useRouter();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const {
    addItem,
    busy: cartBusy,
  } = useCart();

  const [addingToCart, setAddingToCart] =
    useState(false);

  const activeVariants = product.variants.filter(
    (variant) => variant.isActive
  );

  // Prefer a variant that is currently in stock
  const defaultVariant =
    activeVariants.find(
      (variant) => getAvailableStock(variant) > 0
    ) ?? activeVariants[0];

  const [selectedVariantId, setSelectedVariantId] =
    useState<string | null>(
      defaultVariant?.id ?? null
    );

  const [quantity, setQuantity] = useState(1);

  const [message, setMessage] = useState("");

  // Retrieve the selected variant
  const selectedVariant =
  activeVariants.find(
    (variant) =>
      variant.id === selectedVariantId
  ) ?? defaultVariant;

  const selections = selectedVariant
    ? getVariantSelections(selectedVariant)
    : {};

  const availableStock = selectedVariant
    ? getAvailableStock(selectedVariant)
    : 0;

  // Selected variant price
  const unitPrice = selectedVariant
    ? Number(selectedVariant.price)
    : 0;

  // Ensure that quantity is within available stock
  const safeQuantity =
    availableStock > 0
        ? Math.min(
            Math.max(quantity, 1),
            availableStock
        )
        : 0;

  // Calculate subtotal
  const subtotal = unitPrice * safeQuantity;

  const discount = selectedVariant
    ? getDiscountPercentage(
        selectedVariant.price,
        selectedVariant.compareAtPrice
      )
    : 0;

  const attributes = (
    product.attributes ?? []
  ).filter((attribute) =>
    activeVariants.some((variant) =>
      variant.attributeValues?.some(
        (item) =>
          item.attributeValue.attributeId ===
          attribute.id
      )
    )
  );

  // Use variant images when available
  const generalImages = product.images.filter(
    (image) => !image.variantId
  );

  const variantImages = selectedVariant
  ? selectedVariant.images?.length
    ? selectedVariant.images
    : product.images.filter(
        (image) =>
          image.variantId === selectedVariant.id
      )
  : [];

  const galleryImages =
    variantImages.length > 0
      ? variantImages
      : generalImages;

  // Update selected variant when an attribute changes
  const handleAttributeSelect = (
    attributeId: string,
    attributeValueId: string
  ) => {
    const nextSelections = {
      ...selections,
      [attributeId]: attributeValueId,
    };

    // First attempt an exact variant match
    const exactVariant = findMatchingVariant(
      activeVariants,
      nextSelections
    );

    if (exactVariant) {
      setSelectedVariantId(exactVariant.id);

      setQuantity(1);

      setMessage("");

      return;
    }

    // Find variants containing the selected value
    const matchingVariants =
        getVariantsByAttributeValue(
        activeVariants,
        attributeId,
        attributeValueId
    );

    // Prefer an available variant
    const fallbackVariant =
        matchingVariants.find(
        (variant) =>
            getAvailableStock(variant) > 0
        ) ??
        matchingVariants[0];

    if (!fallbackVariant) {
        return;
    }

    setSelectedVariantId(
        fallbackVariant.id
    );

    setQuantity(1);

    setMessage("");
  };

  // For products with variants but no attributes
  const handleVariantSelect = (
    variantId: string
  ) => {
    const variant = activeVariants.find(
      (item) => item.id === variantId
    );

    if (!variant) {
      return;
    }

    setSelectedVariantId(variant.id);
    setQuantity(1);
    setMessage("");
  };

  // Prepare cart data for the upcoming cart phase
  async function handleAddToCart() {
    setMessage("");

    if (authLoading || addingToCart) {
      return;
    }

    if (!user) {
      router.push("/login");

      return;
    }

    if (user.role !== "CUSTOMER") {
      router.push("/access-denied");

      return;
    }

    if (!selectedVariant) {
      setMessage(
        "Please select a product variant."
      );

      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > availableStock
    ) {
      setMessage(
        "The requested quantity is unavailable."
      );

      return;
    }

    setAddingToCart(true);

    try {
      await addItem({
        productId: product.id,

        variantId: selectedVariant.id,

        quantity,
      });

      setMessage(
        "Product added to your shopping cart successfully."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to add product to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  }

  const canAddToCart =
    Boolean(selectedVariant) &&
    Number.isFinite(unitPrice) &&
    unitPrice >= 0 &&
    Number.isInteger(safeQuantity) &&
    safeQuantity > 0 &&
    safeQuantity <= availableStock;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
      {/* Product Gallery */}
      <ProductGallery
        key={selectedVariant?.id ?? product.id}
        images={galleryImages}
        productName={product.name}
      />

      {/* Product Information */}
      <div className="min-w-0 space-y-6">
        {product.brand && (
          <p className="text-sm font-semibold uppercase tracking-wider text-green-800">
            {product.brand}
          </p>
        )}

        <h1 className="text-3xl font-bold leading-tight md:text-4xl">
          {product.name}
        </h1>

        {/* Pricing */}
        {selectedVariant ? (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold text-green-800">
              {formatPrice(selectedVariant.price)}
            </span>

            {discount > 0 &&
              selectedVariant.compareAtPrice != null && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(
                      selectedVariant.compareAtPrice
                    )}
                  </span>

                  <span className="rounded-md bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                    {discount}% OFF
                  </span>
                </>
              )}
          </div>
        ) : (
          <p className="text-lg text-gray-500">
            Price not available
          </p>
        )}

        {product.shortDescription && (
          <p className="leading-7 text-gray-600">
            {product.shortDescription}
          </p>
        )}

        {selectedVariant && (
          <p className="text-sm text-gray-500">
            SKU: {selectedVariant.sku}
          </p>
        )}

        <hr className="border-gray-200" />

        {/* Dynamic Attribute Selection */}
        <ProductVariantSelector
          attributes={attributes}
          variants={activeVariants}
          selections={selections}
          onSelect={handleAttributeSelect}
        />

        {/* Variant Selection Without Attributes */}
        {attributes.length === 0 &&
          activeVariants.length > 1 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold">
                Select Variant
              </h3>

              <select
                aria-label="Select product variant"
                value={selectedVariant?.id ?? ""}
                onChange={(event) =>
                  handleVariantSelect(
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 bg-white p-3"
              >
                {activeVariants.map(
                  (variant: ProductVariant) => (
                    <option
                      key={variant.id}
                      value={variant.id}
                    >
                      {variant.variantName ??
                        variant.sku}
                      {" - "}
                      {formatPrice(variant.price)}
                    </option>
                  )
                )}
              </select>
            </div>
          )}

        {/* Inventory Status */}
        {selectedVariant ? (
          availableStock > 0 ? (
            <p className="font-medium text-green-700">
              In Stock — {availableStock} available
            </p>
          ) : (
            <p className="font-medium text-red-600">
              Out of Stock
            </p>
          )
        ) : (
          <p className="font-medium text-gray-500">
            Product currently unavailable
          </p>
        )}

        {/* Quantity Selection */}
        <ProductQuantity
            quantity={safeQuantity}
            max={availableStock}
            onChange={(value) => {
                setQuantity(value);
                setMessage("");
            }}
        />

        {/* Subtotal */}
        {selectedVariant &&
          availableStock > 0 &&
          Number.isFinite(unitPrice) &&
          unitPrice >= 0 && (
            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">

               <span className="font-medium">
                  Subtotal
                </span>

                <span className="text-xl font-bold">
                  {formatPrice(subtotal)}
                </span>

            </div>
        )}

        {/* Add to Cart */}
        <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={
            !canAddToCart ||
            addingToCart ||
            cartBusy ||
            authLoading
          }
          onClick={handleAddToCart}
          className="flex flex-1 items-center justify-center gap-3 rounded-lg bg-green-800 px-6 py-4 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {addingToCart ? (
            <LoaderCircle
              size={21}
              className="animate-spin"
            />
          ) : (
            <ShoppingCart size={21} />
          )}

          {addingToCart
            ? "Adding to Cart..."
            : !selectedVariant
              ? "Currently Unavailable"
              : availableStock === 0
                ? "Out of Stock"
                : "Add to Cart"}
        </button>

        <WishlistButton
          productId={product.id}
        />
      </div>

        {message && (
          <p
            role="status"
            className="rounded-lg bg-gray-100 p-4 text-sm text-gray-700"
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}