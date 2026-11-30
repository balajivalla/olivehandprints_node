
export default function ProductDetailsSkeleton() {
  return (
    <div
      className="animate-pulse"
      aria-busy="true"
      aria-label="Loading product details"
    >
      {/* Breadcrumb Skeleton */}
      <div className="mb-8 h-4 w-2/3 rounded bg-gray-200" />

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery Skeleton */}
        <div className="space-y-4">
          <div className="aspect-square rounded-xl bg-gray-200" />

          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-lg bg-gray-200"
                />
              )
            )}
          </div>
        </div>

        {/* Product Information Skeleton */}
        <div className="space-y-6">
          <div className="h-4 w-32 rounded bg-gray-200" />

          <div className="h-10 w-full rounded bg-gray-200" />

          <div className="h-8 w-1/3 rounded bg-gray-200" />

          <div className="space-y-3">
            <div className="h-4 w-full rounded bg-gray-100" />

            <div className="h-4 w-3/4 rounded bg-gray-100" />
          </div>

          <div className="h-4 w-32 rounded bg-gray-200" />

          <div className="flex gap-3">
            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-12 w-16 rounded-lg bg-gray-200"
                />
              )
            )}
          </div>

          <div className="h-4 w-40 rounded bg-gray-200" />

          <div className="h-12 w-36 rounded-lg bg-gray-200" />

          <div className="h-14 w-full rounded-lg bg-gray-200" />
        </div>
      </div>

      {/* Description Skeleton */}
      <div className="mt-16 space-y-4 rounded-xl border border-gray-200 p-8">
        <div className="h-7 w-48 rounded bg-gray-200" />

        <div className="h-4 w-full rounded bg-gray-100" />

        <div className="h-4 w-full rounded bg-gray-100" />

        <div className="h-4 w-2/3 rounded bg-gray-100" />
      </div>
    </div>
  );
}