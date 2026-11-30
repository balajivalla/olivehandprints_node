
import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <main
      className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-6"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div
        role="status"
        className="flex flex-col items-center text-center"
      >
        <LoaderCircle
          size={48}
          className="mb-6 animate-spin text-green-800"
        />

        <h2 className="text-xl font-semibold text-gray-900">
          Loading...
        </h2>

        <p className="mt-3 text-sm text-gray-500">
          Please wait while we prepare your page.
        </p>
      </div>
    </main>
  );
}