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

export default function RegisterForm() {
  const router = useRouter();

  const { register } = useAuth();

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700";

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError("");

    // Validate password length
    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters"
      );

      return;
    }

    // bcrypt supports a maximum of 72 bytes
    if (new TextEncoder().encode(password).length > 72) {
      setError("Password is too long");

      return;
    }

    // Confirm password validation
    if (password !== confirmPassword) {
      setError("Passwords do not match");

      return;
    }

    setLoading(true);

    try {
      const user = await register({
        name: name.trim(),

        email: email.trim().toLowerCase(),

        password,

        ...(phone.trim()
          ? { phone: phone.trim() }
          : {}),
      });

      if (user.role !== "CUSTOMER") {
        router.replace("/access-denied");
        router.refresh();
        return;
      }

      // Registration automatically logs in the user
      router.replace("/account");

      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to register. Please try again."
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

      {/* Full name */}
      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-medium"
        >
          Full Name
        </label>

        <input
          id="name"
          type="text"
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          autoComplete="name"
          placeholder="Enter your full name"
          minLength={2}
          maxLength={100}
          required
          disabled={loading}
          className={inputClass}
        />
      </div>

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
          className={inputClass}
        />
      </div>

      {/* Phone number */}
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-medium"
        >
          Phone Number (Optional)
        </label>

        <input
          id="phone"
          type="tel"
          value={phone}
          onChange={(event) =>
            setPhone(event.target.value)
          }
          autoComplete="tel"
          placeholder="Enter your phone number"
          pattern="[+]?[0-9]{10,15}"
          disabled={loading}
          className={inputClass}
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
            autoComplete="new-password"
            placeholder="Create a password"
            minLength={8}
            maxLength={72}
            required
            disabled={loading}
            className={`${inputClass} pr-12`}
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

        <p className="mt-1 text-xs text-gray-500">
          Password must contain at least 8 characters.
        </p>
      </div>

      {/* Confirm password */}
      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-medium"
        >
          Confirm Password
        </label>

        <input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(event.target.value)
          }
          autoComplete="new-password"
          placeholder="Confirm your password"
          required
          disabled={loading}
          className={inputClass}
        />
      </div>

      {/* Registration button */}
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

        {loading
          ? "Creating account..."
          : "Create Account"}
      </button>

      {/* Login link */}
      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}

        <Link
          href="/login"
          className="font-semibold text-green-800 hover:underline"
        >
          Login
        </Link>
      </p>
    </form>
  );
}