import type { Metadata } from "next";

import Link from "next/link";

import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Access Denied",

  robots: {
    index: false,
    follow: false,
  },
};

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 py-12">

      <div className="w-full max-w-lg rounded-xl border bg-white p-8 text-center shadow-sm">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">

          <ShieldAlert
            size={40}
            className="text-red-600"
          />

        </div>

        <h1 className="mb-4 text-3xl font-bold">
          Access Denied
        </h1>

        <p className="mb-8 text-gray-600">
          You do not have permission to access this page.
        </p>

        <Link
          href="/"
          className="inline-flex rounded-lg bg-green-800 px-6 py-3 font-medium text-white hover:bg-green-900"
        >
          Return to Home
        </Link>

      </div>

    </main>
  );
}