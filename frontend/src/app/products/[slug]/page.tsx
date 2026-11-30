
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/store-api";

import { Suspense } from "react";

import ProductDetails from "@/components/products/ProductDetails";
import ProductDetailsSkeleton from "@/components/products/ProductDetailsSkeleton";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}


export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      description:
        "The requested product is unavailable.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    product.shortDescription ||
    product.description?.slice(0, 160) ||
    `Explore ${product.name} at Olive Handprints.`;

  const primaryImage =
    product.images.find(
      (image) =>
        image.isPrimary && !image.variantId
    ) ??
    product.images.find(
      (image) => !image.variantId
    ) ??
    product.images[0];

  return {
    title: product.name,

    description,

    openGraph: {
      title: product.name,
      description,
      type: "website",

      images: primaryImage
        ? [
            {
              url: primaryImage.imageUrl,
              alt:
                primaryImage.altText ||
                product.name,
            },
          ]
        : [],
    },
  };
}

export default function ProductPage({
  params,
}: ProductPageProps) {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Suspense
          fallback={<ProductDetailsSkeleton />}
        >
          <ProductDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}