import type {
  WishlistItem,
} from "@/types/wishlist";

import WishlistProductCard from "./WishlistProductCard";

export default function WishlistGrid({
  items,
}: {
  items: WishlistItem[];
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

      {items.map((item) => (
        <WishlistProductCard
          key={item.id}
          item={item}
        />
      ))}

    </div>
  );
}