
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="bg-green-50 px-6 py-24 text-center">
      <div className="mx-auto max-w-4xl">

        <h1 className="mb-6 text-4xl font-bold text-green-900 md:text-5xl">
          Welcome to Olive Handprints
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
          Discover our collection of quality products,
          carefully selected for you.
        </p>

        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-8 py-3 font-semibold text-white transition hover:bg-green-900"
        >
          Shop Now
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}