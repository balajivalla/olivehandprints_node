"use client";

import Link from "next/link";

import {
  UserRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";

export default function AuthNavigation() {
  const { user, loading } = useAuth();

  // Authentication is being initialized
  if (loading) {
    return (
      <span
        role="status"
        aria-label="Checking authentication"
        className="inline-flex items-center gap-2 text-gray-500"
      >
        <LoaderCircle
          size={18}
          className="animate-spin"
        />
      </span>
    );
  }

  // Guest user
  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-2 transition hover:text-green-800"
      >
        <UserRound size={20} />

        <span>Login</span>
      </Link>
    );
  }

  // Administrator
  if (user.role === "ADMIN") {
    return (
      <span className="inline-flex items-center gap-2 text-gray-600">
        <ShieldCheck size={20} />

        <span>Administrator</span>
      </span>
    );
  }

  // Authenticated customer
  return (
    <Link
      href="/account"
      className="inline-flex items-center gap-2 transition hover:text-green-800"
    >
      <UserRound size={20} />

      <span>My Account</span>
    </Link>
  );
}