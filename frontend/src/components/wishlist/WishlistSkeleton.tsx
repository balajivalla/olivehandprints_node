export default function WishlistSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading wishlist"
      className="grid animate-pulse gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({
        length: 4,
      }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-gray-200"
        >
          <div className="aspect-square bg-gray-200" />

          <div className="space-y-4 p-5">

            <div className="h-5 w-3/4 rounded bg-gray-200" />

            <div className="h-4 w-1/2 rounded bg-gray-200" />

            <div className="h-10 rounded bg-gray-200" />

          </div>
        </div>
      ))}
    </div>
  );
}