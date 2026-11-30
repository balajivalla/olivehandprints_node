
"use client";

import {
  Minus,
  Plus,
} from "lucide-react";

interface ProductQuantityProps {
  quantity: number;

  max: number;

  onChange: (quantity: number) => void;
}

export default function ProductQuantity({
  quantity,
  max,
  onChange,
}: ProductQuantityProps) {
  const isDisabled = max <= 0;

  const displayedQuantity = isDisabled
    ? 0
    : Math.min(
        Math.max(quantity, 1),
        max
      );

  function decreaseQuantity() {
    if (
      isDisabled ||
      displayedQuantity <= 1
    ) {
      return;
    }

    onChange(
      displayedQuantity - 1
    );
  }

  function increaseQuantity() {
    if (
      isDisabled ||
      displayedQuantity >= max
    ) {
      return;
    }

    onChange(
      displayedQuantity + 1
    );
  }

  return (
    <div className="space-y-2">

      <p className="font-semibold text-gray-900">
        Quantity
      </p>

      <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-300">

        {/* Decrease */}
        <button
          type="button"
          onClick={decreaseQuantity}
          disabled={
            isDisabled ||
            displayedQuantity <= 1
          }
          aria-label="Decrease quantity"
          className="flex h-11 w-11 items-center justify-center hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
        >
          <Minus size={18} />
        </button>

        {/* Quantity */}
        <output
          aria-live="polite"
          aria-label="Selected quantity"
          className="flex h-11 min-w-14 items-center justify-center border-x border-gray-300 px-3 font-semibold"
        >
          {displayedQuantity}
        </output>

        {/* Increase */}
        <button
          type="button"
          onClick={increaseQuantity}
          disabled={
            isDisabled ||
            displayedQuantity >= max
          }
          aria-label="Increase quantity"
          className="flex h-11 w-11 items-center justify-center hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
        >
          <Plus size={18} />
        </button>

      </div>

      {!isDisabled && (
        <p className="text-xs text-gray-500">
          Maximum {max} available
        </p>
      )}

    </div>
  );
}