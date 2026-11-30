
const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not configured"
  );
}

type ApiParam =
  | string
  | number
  | boolean
  | undefined
  | null;

type ApiOptions = RequestInit & {
  params?: Record<string, ApiParam>;
};

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const {
    params,
    headers,
    ...fetchOptions
  } = options;

  const baseUrl = API_URL!.replace(/\/+$/, "");

  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const url = new URL(
    `${baseUrl}${normalizedEndpoint}`,
    typeof window === "undefined"
      ? "http://localhost"
      : window.location.origin
  );

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {
        url.searchParams.set(
          key,
          String(value)
        );
      }
    });
  }

  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Accept")) {
    requestHeaders.set(
      "Accept",
      "application/json"
    );
  }

  if (
    typeof fetchOptions.body === "string" &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set(
      "Content-Type",
      "application/json"
    );
  }

  const response = await fetch(
    url.toString(),
    {
      credentials: "include",
      ...fetchOptions,
      headers: requestHeaders,
    }
  );

  const data = await response.json().catch(
    () => null
  );

  if (!response.ok) {
    throw new Error(
      data?.message ||
        `API request failed: ${response.status}`
    );
  }

  if (data?.success === false) {
    throw new Error(
      data.message ||
        "API returned an unsuccessful response"
    );
  }

  return data as T;
}