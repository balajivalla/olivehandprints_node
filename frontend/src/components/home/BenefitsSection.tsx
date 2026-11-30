
import {
  ShoppingBag,
  ShieldCheck,
  Headphones,
  PackageCheck,
} from "lucide-react";

const benefits = [
  {
    icon: ShoppingBag,
    title: "Quality Products",
    description:
      "Explore our carefully selected product collection.",
  },
  {
    icon: ShieldCheck,
    title: "Account Security",
    description:
      "Shop using your personal customer account.",
  },
  {
    icon: PackageCheck,
    title: "Easy Shopping",
    description:
      "Browse products and choose your preferred variations.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Get assistance with your shopping enquiries.",
  },
];

export default function BenefitsSection() {
  return (
    <section className="border-y border-gray-200 bg-green-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-green-900">
            Why Shop With Us?
          </h2>

          <p className="mt-3 text-gray-600">
            Discover the Olive Handprints shopping experience.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <Icon
                    size={30}
                    className="text-green-800"
                  />
                </div>

                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                  {benefit.title}
                </h3>

                <p className="max-w-xs text-sm leading-6 text-gray-600">
                  {benefit.description}
                </p>
              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
}