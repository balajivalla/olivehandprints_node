
"use client";

import { useEffect } from "react";
import Link from "next/link";

import {
  AlertTriangle,
  RefreshCw,
  Home,
} from "lucide-react";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-6 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <AlertTriangle
            size={40}
            className="text-red-600"
          />
        </div>

        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          Something went wrong
        </h1>

        <p className="mb-8 leading-7 text-gray-600">
          We encountered an unexpected error while
          loading this page. Please try again.
        </p>

        <div className="flex flex-wrap justify-center gap-4">

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
          >
            <Home size={18} />
            Back to Home
          </Link>

        </div>
      </div>
    </main>
  );
}