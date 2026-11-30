import Link from "next/link";
import { cacheLife } from "next/cache";

async function CopyrightYear() {
  "use cache";

  cacheLife("days");

  return new Date().getFullYear();
}

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-900 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <h2 className="mb-4 text-xl font-bold">
            Olive Handprints
          </h2>

          <p className="text-sm leading-7 text-gray-300">
            Discover quality products and enjoy a simple,
            convenient online shopping experience.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">
            Quick Links
          </h3>

          <nav
            aria-label="Footer navigation"
            className="flex flex-col gap-3 text-sm text-gray-300"
          >
            <Link href="/">Home</Link>
            <Link href="/products">Products</Link>
            <Link href="/login">Login</Link>
          </nav>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">
            Customer Support
          </h3>

          <p className="text-sm leading-7 text-gray-300">
            Customer support information will be added here.
          </p>
        </div>
      </div>

      <div className="border-t border-gray-700 px-6 py-5 text-center text-sm text-gray-400">
        &copy; <CopyrightYear /> Olive Handprints.
        All rights reserved.
      </div>
    </footer>
  );
}