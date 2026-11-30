"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";

export default function LoginForm() {
  const router = useRouter();

  const { login } = useAuth();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      const user = await login({
        email,
        password,
      });

      // Prevent administrator access
      if (user.role !== "CUSTOMER") {
        router.replace("/access-denied");
        router.refresh();
        return;
      }

      // Redirect authenticated customer
      router.replace("/account");

      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to login. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Email address */}
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium"
        >
          Email Address
        </label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          autoComplete="email"
          placeholder="Enter your email"
          required
          disabled={loading}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
        />
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            disabled={loading}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700"
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((value) => !value)
            }
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-500"
          >
            {showPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>
        </div>
      </div>

      {/* Login button */}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-800 px-5 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && (
          <LoaderCircle
            size={20}
            className="animate-spin"
          />
        )}

        {loading ? "Logging in..." : "Login"}
      </button>

      {/* Registration link */}
      <p className="text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}

        <Link
          href="/register"
          className="font-semibold text-green-800 hover:underline"
        >
          Register
        </Link>
      </p>
    </form>
  );
}