import type { Metadata } from "next";

import { Suspense } from "react";

import AccountDetails from "@/components/account/AccountDetails";

import AccountSkeleton from "@/components/account/AccountSkeleton";

export const metadata: Metadata = {
  title: "My Account",

  robots: {
    index: false,

    follow: false,
  },
};

export default function AccountPage() {
  return (
    <main className="min-h-[70vh] bg-gray-50 px-4 py-12">

      <div className="mx-auto max-w-4xl">

        <h1 className="mb-8 text-3xl font-bold">
          My Account
        </h1>

        <Suspense
          fallback={<AccountSkeleton />}
        >

          <AccountDetails />

        </Suspense>

      </div>

    </main>
  );
}