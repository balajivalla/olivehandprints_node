import "server-only";

import { cookies } from "next/headers";

import type {
  AuthResponse,
  AuthUser,
} from "@/types/auth";

const BACKEND_API_URL =
  process.env.BACKEND_API_URL;

// GET CURRENT SERVER USER
export async function getServerUser():
  Promise<AuthUser | null> {
  if (!BACKEND_API_URL) {
    throw new Error(
      "BACKEND_API_URL is not configured"
    );
  }

  const cookieStore =
    await cookies();

  const accessToken =
    cookieStore.get(
      "accessToken"
    )?.value;

  if (!accessToken) {
    return null;
  }

  const response = await fetch(
    `${BACKEND_API_URL.replace(/\/$/, "")}/auth/me`,
    {
      method: "GET",

      cache: "no-store",

      headers: {
        Accept: "application/json",

        Cookie:
          `accessToken=${encodeURIComponent(accessToken)}`,
      },
    }
  );

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      "Unable to verify authentication"
    );
  }

  const result: AuthResponse =
    await response.json();

  if (!result.success) {
    return null;
  }

  return result.user ?? null;
}

// CHECK REFRESH TOKEN AVAILABILITY
export async function hasRefreshToken():
  Promise<boolean> {
  const cookieStore =
    await cookies();

  return Boolean(
    cookieStore.get(
      "refreshToken"
    )?.value
  );
}