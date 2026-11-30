import "server-only";

import {
  NextRequest,
  NextResponse,
} from "next/server";

type Resource = "cart" | "wishlist";

export async function proxyCommerceRequest(
  request: NextRequest,
  resource: Resource,
  path: string[]
) {
  const method = request.method;

  const backendUrl =
    process.env.BACKEND_API_URL;

  const appOrigin =
    process.env.APP_ORIGIN;

  const isRoot = path.length === 0;

  const isItems =
    path.length === 1 &&
    path[0] === "items";

  const isItem =
    path.length === 2 &&
    path[0] === "items" &&
    typeof path[1] === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      path[1]
    );

  const allowed =
    (
      isRoot &&
      ["GET", "DELETE"].includes(method)
    ) ||
    (
      isItems &&
      method === "POST"
    ) ||
    (
      isItem &&
      (
        method === "DELETE" ||
        (
          resource === "cart" &&
          method === "PATCH"
        )
      )
    );

  if (!allowed) {
    return NextResponse.json(
      {
        success: false,

        message: "Invalid API route.",
      },
      {
        status: 404,
      }
    );
  }

  if (!backendUrl || !appOrigin) {
    return NextResponse.json(
      {
        success: false,

        message:
          "Backend configuration is missing.",
      },
      {
        status: 500,
      }
    );
  }

  if (
    method !== "GET" &&
    request.headers.get("origin") !==
      appOrigin
  ) {
    return NextResponse.json(
      {
        success: false,

        message: "Invalid request origin.",
      },
      {
        status: 403,
      }
    );
  }

  const headers = new Headers({
    Accept: "application/json",
  });

  const accessToken =
    request.cookies.get(
      "accessToken"
    )?.value;

  if (accessToken) {
    headers.set(
      "Cookie",

      `accessToken=${encodeURIComponent(
        accessToken
      )}`
    );
  }

  if (method !== "GET") {
    headers.set("Origin", appOrigin);
  }

  let body: string | undefined;

  if (
    method === "POST" ||
    method === "PATCH"
  ) {
    body = await request.text();

    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const suffix = path.length
    ? `/${path.map(encodeURIComponent).join("/")}`
    : "";

  try {
    const response = await fetch(
      `${backendUrl.replace(/\/+$/, "")}/${resource}${suffix}`,
      {
        method,

        headers,

        body,

        cache: "no-store",

        redirect: "error",
      }
    );

    return new NextResponse(
      await response.text(),
      {
        status: response.status,

        headers: {
          "Content-Type":
            response.headers.get(
              "content-type"
            ) ?? "application/json",

          "Cache-Control":
            "private, no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,

        message:
          "Unable to connect to the backend.",
      },
      {
        status: 502,
      }
    );
  }
}