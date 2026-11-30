import {
  refreshSession,
} from "@/lib/auth-api";

export class CommerceApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);

    this.name = "CommerceApiError";
  }
}

export async function commerceRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(
    options.headers
  );

  headers.set(
    "Accept",
    "application/json"
  );

  if (options.body) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const execute = () =>
    fetch(endpoint, {
      ...options,

      headers,

      credentials: "same-origin",

      cache: "no-store",
    });

  let response = await execute();

  // Retry once after refreshing expired access token
  if (response.status === 401) {
    const user = await refreshSession();

    if (user?.role === "CUSTOMER") {
      response = await execute();
    }
  }

  const result = await response
    .json()
    .catch(() => null);

  if (
    !response.ok ||
    !result ||
    result.success === false
  ) {
    throw new CommerceApiError(
      result?.message ??
        "Unable to complete your request.",

      response.status
    );
  }

  return result as T;
}