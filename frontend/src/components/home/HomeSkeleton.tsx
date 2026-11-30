
export function CategoriesSkeleton() {
  return (
    <section
      className="mx-auto max-w-7xl px-6 py-16"
      aria-busy="true"
      aria-label="Loading categories"
    >
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold">
          Shop by Category
        </h2>

        <p className="mt-3 text-gray-600">
          Explore our product categories.
        </p>
      </div>

      <div className="grid animate-pulse gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-gray-200 bg-white p-6"
          >
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gray-200" />

            <div className="mx-auto mb-3 h-5 w-3/4 rounded bg-gray-200" />

            <div className="mx-auto h-4 w-full rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ProductsSkeleton({
  title = "Latest Products",
  description = "Explore products from our collection.",
  limit = 8,
}: {
  title?: string;
  description?: string;
  limit?: number;
} = {}) {
  return (
    <section
      className="bg-gray-50 px-6 py-16"
      aria-busy="true"
      aria-label="Loading products"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <h2 className="text-3xl font-bold">
            {title}
          </h2>

          <p className="mt-2 text-gray-600">
            {description}
          </p>
        </div>

        <div className="grid animate-pulse gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: limit }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="aspect-square bg-gray-200" />

              <div className="space-y-4 p-5">
                <div className="h-3 w-1/3 rounded bg-gray-200" />

                <div className="h-5 w-3/4 rounded bg-gray-200" />

                <div className="h-6 w-1/2 rounded bg-gray-200" />

                <div className="h-4 w-full rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}