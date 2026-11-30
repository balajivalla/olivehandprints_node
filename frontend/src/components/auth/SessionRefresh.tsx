"use client";

import {
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import { LoaderCircle } from "lucide-react";

import {
  useAuth,
} from "@/components/auth/AuthProvider";

export default function SessionRefresh() {
  const router = useRouter();

  const {
    refreshUser,
  } = useAuth();

  const [error, setError] =
    useState("");

  const [restored, setRestored] =
    useState(false);

  const [attempt, setAttempt] =
    useState(0);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const user =
          await refreshUser();

        if (cancelled) {
          return;
        }

        if (!user) {
          router.replace("/login");
          router.refresh();

          return;
        }

        if (user.role !== "CUSTOMER") {
          router.replace("/access-denied");
          router.refresh();

          return;
        }

        setRestored(true);

        router.refresh();

      } catch {
        if (!cancelled) {
          setError(
            "Unable to restore your session."
          );
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };

  }, [
    refreshUser,
    router,
    attempt,
  ]);

  if (error || restored) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">

        <p className="mb-4 text-gray-600">
          {error ||
            "Your session has been renewed. If this page remains visible, reload the page."}
        </p>

        <button
          type="button"
          onClick={() => {
            if (restored) {
              window.location.reload();

              return;
            }

            setError("");

            setAttempt(
              (value) => value + 1
            );
          }}
          className="rounded-lg bg-green-800 px-5 py-3 text-white"
        >
          {restored
            ? "Reload Page"
            : "Try Again"}
        </button>

      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border bg-white p-10">

      <LoaderCircle
        size={24}
        className="animate-spin text-green-800"
      />

      <span>
        Restoring your session...
      </span>

    </div>
  );
}