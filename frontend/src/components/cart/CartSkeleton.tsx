export default function CartSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading shopping cart"
      className="grid animate-pulse gap-8 lg:grid-cols-[2fr_1fr]"
    >
      <div className="space-y-4">
        {Array.from({
          length: 3,
        }).map((_, index) => (
          <div
            key={index}
            className="flex gap-4 rounded-xl border border-gray-200 p-5"
          >
            <div className="h-24 w-24 rounded-lg bg-gray-200" />

            <div className="flex-1 space-y-4">
              <div className="h-5 w-3/4 rounded bg-gray-200" />

              <div className="h-4 w-1/2 rounded bg-gray-200" />

              <div className="h-8 w-28 rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>

      <div className="h-64 rounded-xl bg-gray-200" />
    </div>
  );
}