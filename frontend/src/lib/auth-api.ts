import type {
  AuthResponse,
  AuthUser,
  LoginInput,
  RegisterInput,
} from "@/types/auth";

const AUTH_API_URL = "/api/auth";

class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);

    this.name = "AuthApiError";
  }
}

async function authRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<AuthResponse> {
  const response = await fetch(
    `${AUTH_API_URL}/${endpoint}`,
    {
      ...options,

      credentials: "include",

      cache: "no-store",

      headers: {
        "Content-Type": "application/json",

        ...options.headers,
      },
    }
  );

  const result: AuthResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new AuthApiError(
      result.message || "Authentication request failed",
      response.status
    );
  }

  return result;
}

// Validate returned user
function extractUser(
  response: AuthResponse
): AuthUser {
  if (!response.user) {
    throw new Error(
      "Invalid authentication response"
    );
  }

  return response.user;
}

// Customer login
export async function login(
  data: LoginInput
): Promise<AuthUser> {
  const result = await authRequest(
    "login",
    {
      method: "POST",

      body: JSON.stringify(data),
    }
  );

  return extractUser(result);
}

// Customer registration
export async function register(
  data: RegisterInput
): Promise<AuthUser> {
  const result = await authRequest(
    "register",
    {
      method: "POST",

      body: JSON.stringify(data),
    }
  );

  return extractUser(result);
}

// Retrieve current user
export async function getCurrentUser():
  Promise<AuthUser | null> {
  try {
    const result = await authRequest(
      "me",
      {
        method: "GET",
      }
    );

    return extractUser(result);

  } catch (error) {
    if (
      error instanceof AuthApiError &&
      error.status === 401
    ) {
      return null;
    }

    throw error;
  }
}

// Prevent simultaneous refresh requests
// within the same browser tab
let refreshPromise:
  Promise<AuthUser | null> | null = null;

// Refresh authentication session
export function refreshSession():
  Promise<AuthUser | null> {

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const result = await authRequest(
        "refresh",
        {
          method: "POST",
        }
      );

      return extractUser(result);

    } catch (error) {
      if (
        error instanceof AuthApiError &&
        error.status === 401
      ) {
        return null;
      }

      throw error;

    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// Logout
export async function logout():
  Promise<void> {
  await authRequest(
    "logout",
    {
      method: "POST",
    }
  );
}