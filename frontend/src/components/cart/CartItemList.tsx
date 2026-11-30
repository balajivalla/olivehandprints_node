import type {
  CartItem as CartItemType,
} from "@/types/cart";

import CartItem from "./CartItem";

export default function CartItemList({
  items,
}: {
  items: CartItemType[];
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <CartItem
          key={item.id}
          item={item}
        />
      ))}
    </div>
  );
}