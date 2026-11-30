import CartIcon from "@/components/cart/CartIcon";

import WishlistIcon from "@/components/wishlist/WishlistIcon";


import AuthNavigation from "@/components/auth/AuthNavigation";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link
          href="/"
          className="text-2xl font-bold text-green-800"
        >
          Olive Handprints
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex flex-wrap items-center gap-6"
        >
          <Link href="/" className="hover:text-green-700">
            Home
          </Link>

          <Link
            href="/products"
            className="hover:text-green-700"
          >
            Products
          </Link>

          <WishlistIcon />

          <CartIcon />

          <AuthNavigation />

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="hover:text-green-700"
          >
            <ShoppingBag size={22} />
          </Link>
        </nav>
      </div>
    </header>
  );
}