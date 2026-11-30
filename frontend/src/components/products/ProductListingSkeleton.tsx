
export default function ProductListingSkeleton() {
  return (
    <div
      className="animate-pulse space-y-8"
      aria-busy="true"
      aria-label="Loading products"
    >
      {/* Search Skeleton */}
      <div className="flex gap-3">
        <div className="h-12 flex-1 rounded-lg bg-gray-200" />

        <div className="h-12 w-24 rounded-lg bg-gray-200" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar Skeleton */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-6 h-6 w-32 rounded bg-gray-200" />

          <div className="space-y-4">
            {Array.from({ length: 7 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-5 w-full rounded bg-gray-100"
                />
              )
            )}
          </div>
        </div>

        {/* Products Skeleton */}
        <div>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="h-7 w-40 rounded bg-gray-200" />

            <div className="h-4 w-32 rounded bg-gray-200" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map(
              (_, index) => (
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
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}