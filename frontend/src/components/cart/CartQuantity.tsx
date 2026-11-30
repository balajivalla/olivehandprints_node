"use client";

import {
  Minus,
  Plus,
} from "lucide-react";

interface CartQuantityProps {
  quantity: number;

  maxQuantity: number;

  disabled?: boolean;

  onChange: (
    quantity: number
  ) => void;
}

export default function CartQuantity({
  quantity,
  maxQuantity,
  disabled = false,
  onChange,
}: CartQuantityProps) {
  const max = Math.min(
    1000,
    maxQuantity
  );

  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-300">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={
          disabled ||
          quantity <= 1 ||
          max < 1
        }
        onClick={() =>
          onChange(
            Math.min(max, quantity - 1)
          )
        }
        className="p-2.5 hover:bg-gray-100 disabled:opacity-40"
      >
        <Minus size={16} />
      </button>

      <output className="min-w-12 border-x border-gray-300 px-3 py-2 text-center">
        {quantity}
      </output>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={
          disabled ||
          quantity >= max
        }
        onClick={() =>
          onChange(quantity + 1)
        }
        className="p-2.5 hover:bg-gray-100 disabled:opacity-40"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}