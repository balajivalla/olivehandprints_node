
"use client";

import type {
  ProductAttribute,
  ProductVariant,
} from "@/types/store";

import {
  getVariantsByAttributeValue,
} from "@/lib/product-utils";

interface ProductVariantSelectorProps {
  attributes: ProductAttribute[];

  variants: ProductVariant[];

  selections: Record<string, string>;

  onSelect: (
    attributeId: string,
    attributeValueId: string
  ) => void;
}

export default function ProductVariantSelector({
  attributes,
  variants,
  selections,
  onSelect,
}: ProductVariantSelectorProps) {
  return (
    <div className="space-y-6">

      {attributes.map((attribute) => {
        const selectedValue =
          attribute.values.find(
            (value) =>
              value.id === selections[attribute.id]
          );

        return (
          <fieldset
            key={attribute.id}
            className="space-y-3"
          >
            <legend className="font-semibold text-gray-900">

              {attribute.name}

              {selectedValue && (
                <span className="ml-2 font-normal text-gray-500">
                  : {selectedValue.value}
                </span>
              )}

            </legend>

            <div className="flex flex-wrap gap-3">

              {attribute.values.map((value) => {
                const isSelected =
                  selections[attribute.id] ===
                  value.id;

                const matchingVariants =
                  getVariantsByAttributeValue(
                    variants,
                    attribute.id,
                    value.id
                  );

                const isDisabled =
                  matchingVariants.length === 0;

                return (
                  <button
                    key={value.id}
                    type="button"
                    disabled={isDisabled}
                    aria-pressed={isSelected}
                    onClick={() =>
                      onSelect(
                        attribute.id,
                        value.id
                      )
                    }
                    className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                      isDisabled
                        ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                        : isSelected
                          ? "border-green-800 bg-green-50 text-green-900 ring-1 ring-green-800"
                          : "border-gray-300 bg-white text-gray-700 hover:border-green-700"
                    }`}
                  >
                    {value.value}
                  </button>
                );
              })}

            </div>
          </fieldset>
        );
      })}

    </div>
  );
}