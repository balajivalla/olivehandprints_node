
export default function AccountSkeleton() {
  return (
    <div
      className="animate-pulse space-y-6"
      role="status"
      aria-label="Loading account"
    >
      {/* Account information skeleton */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">

        {/* Profile heading */}
        <div className="mb-8 flex items-center gap-4">

          <div className="h-20 w-20 rounded-full bg-gray-200" />

          <div className="space-y-3">

            <div className="h-6 w-48 rounded bg-gray-200" />

            <div className="h-4 w-32 rounded bg-gray-200" />

          </div>

        </div>

        {/* Account fields */}
        <div className="grid gap-5 sm:grid-cols-2">

          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border border-gray-200 p-4"
              >

                <div className="h-5 w-5 rounded bg-gray-200" />

                <div className="h-4 w-24 rounded bg-gray-200" />

                <div className="h-5 w-3/4 rounded bg-gray-200" />

              </div>
            )
          )}

        </div>

        {/* Logout button skeleton */}
        <div className="mt-8 border-t pt-6">

          <div className="h-11 w-28 rounded-lg bg-gray-200" />

        </div>

      </div>

      {/* Continue shopping skeleton */}
      <div className="rounded-xl border bg-white p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="space-y-3">

            <div className="h-6 w-40 rounded bg-gray-200" />

            <div className="h-4 w-56 rounded bg-gray-200" />

          </div>

          <div className="h-11 w-40 rounded-lg bg-gray-200" />

        </div>

      </div>

    </div>
  );
}