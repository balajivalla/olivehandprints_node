
import Link from "next/link";

import {
  Home,
  ShoppingBag,
  SearchX,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-6 py-16">

      <div className="mx-auto max-w-xl text-center">

        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <SearchX
            size={48}
            className="text-green-800"
          />
        </div>

        <p className="mb-4 text-7xl font-extrabold text-green-800 md:text-8xl">
          404
        </p>

        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          Page Not Found
        </h1>

        <p className="mx-auto mb-8 max-w-md leading-7 text-gray-600">
          The page you are looking for does not exist,
          may have been moved, or is no longer available.
        </p>

        <div className="flex flex-wrap justify-center gap-4">

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
          >
            <ShoppingBag size={18} />
            Browse Products
          </Link>

        </div>
      </div>
    </main>
  );
}