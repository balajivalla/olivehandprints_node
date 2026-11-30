
import Link from "next/link";

import {
  PackageSearch,
  ArrowLeft,
  Home,
} from "lucide-react";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-6 py-12">

      <div className="max-w-lg text-center">

        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">

          <PackageSearch
            size={48}
            className="text-green-800"
          />

        </div>

        <h1 className="text-3xl font-bold text-gray-900">
          Product Not Found
        </h1>

        <p className="mt-4 leading-relaxed text-gray-600">
          The product you are looking for may
          have been removed or is no longer
          available.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">

          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900"
          >
            <ArrowLeft size={18} />

            Browse Products
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
          >
            <Home size={18} />

            Home
          </Link>

        </div>

      </div>

    </main>
  );
}