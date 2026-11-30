
"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  LogOut,
  LoaderCircle,
} from "lucide-react";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

export default function LogoutButton() {

  const router = useRouter();

  const { logout } = useAuth();

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleLogout = async () => {

    if (loading) {
      return;
    }

    setLoading(true);

    setError("");

    try {
      // Revoke backend refresh token
      // and clear authentication cookies
      await logout();

      // Redirect customer to login page
      router.replace("/login");

      // Refresh server components
      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to logout. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">

      {error && (
        <p
          role="alert"
          className="text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >

        {loading ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
        ) : (
          <LogOut size={18} />
        )}

        {loading
          ? "Logging out..."
          : "Logout"}

      </button>

    </div>
  );
}