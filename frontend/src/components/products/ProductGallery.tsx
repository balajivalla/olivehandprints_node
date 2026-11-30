"use client";

import Image from "next/image";
import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Package,
} from "lucide-react";

import type { ProductImage } from "@/types/store";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const [selectedImageId, setSelectedImageId] =
    useState<string | null>(null);

  // Sort images according to their configured order
  const sortedImages = [...images].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  // Retrieve the selected or primary image
  const selectedImage =
    sortedImages.find(
      (image) => image.id === selectedImageId
    ) ??
    sortedImages.find(
      (image) => image.isPrimary
    ) ??
    sortedImages[0];

  // Retrieve the current image index
  const selectedIndex = sortedImages.findIndex(
    (image) => image.id === selectedImage?.id
  );

  // Navigate between product images
  function changeImage(direction: number) {
    if (sortedImages.length <= 1) {
      return;
    }

    const nextIndex =
      (
        selectedIndex +
        direction +
        sortedImages.length
      ) % sortedImages.length;

    const nextImage = sortedImages[nextIndex];

    if (nextImage) {
      setSelectedImageId(nextImage.id);
    }
  }

  return (
    <div className="min-w-0 space-y-4">

      {/* Main Image */}
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">

        {selectedImage ? (
          <Image
            src={selectedImage.imageUrl}
            alt={
              selectedImage.altText ||
              productName
            }
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-contain"
          />
        ) : (
          <Package
            size={80}
            className="text-gray-300"
          />
        )}

        {/* Gallery Controls */}
        {sortedImages.length > 1 && (
          <>
            {/* Previous Image Button */}
            <button
              type="button"
              onClick={() => changeImage(-1)}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white p-2 shadow hover:bg-gray-100"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Next Image Button */}
            <button
              type="button"
              onClick={() => changeImage(1)}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white p-2 shadow hover:bg-gray-100"
            >
              <ChevronRight size={24} />
            </button>

            {/* Image Counter */}
            <span
              aria-live="polite"
              className="absolute bottom-3 right-3 z-10 rounded-md bg-black/60 px-3 py-1 text-xs text-white"
            >
              {selectedIndex + 1} / {sortedImages.length}
            </span>
          </>
        )}

      </div>

      {/* Image Thumbnails */}
      {sortedImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">

          {sortedImages.map((image, index) => {
            const isSelected =
              image.id === selectedImage?.id;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() =>
                  setSelectedImageId(image.id)
                }
                aria-label={`View ${productName} image ${index + 1}`}
                aria-pressed={isSelected}
                className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-white ${
                  isSelected
                    ? "border-green-800"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <Image
                  src={image.imageUrl}
                  alt={
                    image.altText ||
                    `${productName} thumbnail ${index + 1}`
                  }
                  fill
                  sizes="(max-width: 639px) 25vw, 120px"
                  loading="lazy"
                  className="object-cover"
                />
              </button>
            );
          })}

        </div>
      )}

    </div>
  );
}