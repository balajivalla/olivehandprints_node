import Link from "next/link";

import { redirect } from "next/navigation";

import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import {
  getServerUser,
  hasRefreshToken,
} from "@/lib/auth-server";

import LogoutButton from "@/components/auth/LogoutButton";

import SessionRefresh from "@/components/auth/SessionRefresh";

export default async function AccountDetails() {
  const user =
    await getServerUser();

  // Check authentication
  if (!user) {
    const canRefresh =
      await hasRefreshToken();

    if (canRefresh) {
      return <SessionRefresh />;
    }

    redirect("/login");
  }

  // Prevent administrators from
  // accessing customer account
  if (user.role !== "CUSTOMER") {
    redirect("/access-denied");
  }

  const accountFields = [
    {
      label: "Full Name",
      value: user.name,
      icon: UserRound,
    },
    {
      label: "Email Address",
      value: user.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: user.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Account Type",
      value: user.role,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">

      <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">

        <div className="mb-8 flex items-center gap-4">

          <div className="rounded-full bg-green-100 p-4">

            <UserRound
              size={36}
              className="text-green-800"
            />

          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Welcome, {user.name}
            </h2>

            <p className="text-gray-500">
              Customer Account
            </p>

          </div>

        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          {accountFields.map((field) => {
            const Icon = field.icon;

            return (
              <div
                key={field.label}
                className="rounded-lg border p-4"
              >

                <Icon
                  size={20}
                  className="mb-3 text-green-800"
                />

                <p className="text-sm text-gray-500">
                  {field.label}
                </p>

                <p className="break-words font-semibold">
                  {field.value}
                </p>

              </div>
            );
          })}

        </div>

        <div className="mt-8 border-t pt-6">

          <LogoutButton />

        </div>

      </div>

      <div className="rounded-xl border bg-white p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-xl font-semibold">
              Continue Shopping
            </h2>

            <p className="text-gray-500">
              Explore our latest products.
            </p>

          </div>

          <Link
            href="/products"
            className="flex items-center gap-2 rounded-lg bg-green-800 px-5 py-3 text-white"
          >

            <ShoppingBag size={18} />

            Browse Products

          </Link>

        </div>

      </div>

    </div>
  );
}