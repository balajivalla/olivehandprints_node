"use client";

import {
  useEffect,
  type ReactNode,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  LoaderCircle,
} from "lucide-react";

import {
  useAuth,
} from "./AuthProvider";

export default function CustomerGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace("/login");

      return;
    }

    if (user.role !== "CUSTOMER") {
      router.replace("/access-denied");
    }
  }, [user, loading, router]);

  if (
    loading ||
    !user ||
    user.role !== "CUSTOMER"
  ) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-3 text-gray-500"
      >
        <LoaderCircle className="animate-spin" />

        Checking customer access...
      </div>
    );
  }

  return children;
}