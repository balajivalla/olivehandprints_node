
import { Suspense } from "react";

import HeroSection from "@/components/home/HeroSection";
import HomeCategories from "@/components/home/HomeCategories";
import HomeProducts from "@/components/home/HomeProducts";
import BenefitsSection from "@/components/home/BenefitsSection";

import {
  CategoriesSkeleton,
  ProductsSkeleton,
} from "@/components/home/HomeSkeleton";

export default function HomePage() {
  return (
    <main>

      {/* Hero Section */}
      <HeroSection />

      {/* Product Categories */}
      <Suspense fallback={<CategoriesSkeleton />}>
        <HomeCategories />
      </Suspense>

      {/* Featured Products */}
      <Suspense
        fallback={
          <ProductsSkeleton
            title="Featured Products"
            description="Explore our specially selected products."
            limit={8}
          />
        }
      >
        <HomeProducts
          type="featured"
          limit={8}
        />
      </Suspense>

      {/* New Arrivals */}
      <Suspense
        fallback={
          <ProductsSkeleton
            title="New Arrivals"
            description="Discover the latest additions to our collection."
            limit={8}
          />
        }
      >
        <HomeProducts
          type="latest"
          limit={8}
        />
      </Suspense>

      {/* Shopping Benefits */}
      <BenefitsSection />

    </main>
  );
}