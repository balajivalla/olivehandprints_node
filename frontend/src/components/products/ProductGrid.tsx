
import ProductCard from "@/components/products/ProductCard";
import EmptyProducts from "@/components/products/EmptyProducts";

import type { Product } from "@/types/store";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({
  products,
}: ProductGridProps) {
  if (products.length === 0) {
    return <EmptyProducts />;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}

    </div>
  );
}