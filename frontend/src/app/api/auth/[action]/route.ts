
import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL =
  process.env.BACKEND_API_URL;

const allowedActions = new Set([
  "login",
  "register",
  "me",
  "refresh",
  "logout",
]);

interface RouteContext {
  params: Promise<{
    action: string;
  }>;
}

async function forwardRequest(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {

  const { action } =
    await context.params;

  if (!allowedActions.has(action)) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid authentication endpoint",
      },
      { status: 404 }
    );
  }

  const expectedMethod =
    action === "me" ? "GET" : "POST";

  if (request.method !== expectedMethod) {
    return NextResponse.json(
      {
        success: false,
        message: "Method not allowed",
      },
      { status: 405 }
    );
  }

  if (!BACKEND_API_URL) {
    return NextResponse.json(
      {
        success: false,
        message: "Backend API is not configured",
      },
      { status: 500 }
    );
  }

  // Validate origin for browser write requests
  if (request.method === "POST") {
    const expectedOrigin =
      process.env.APP_ORIGIN;

    const origin =
      request.headers.get("origin");

    if (!expectedOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "APP_ORIGIN is not configured",
        },
        { status: 500 }
      );
    }

    if (origin !== expectedOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "Request origin is not allowed",
        },
        { status: 403 }
      );
    }
  }

  try {
    const headers = new Headers();

    headers.set(
      "Accept",
      "application/json"
    );

    const cookie =
      request.headers.get("cookie");

    if (cookie) {
      headers.set("Cookie", cookie);
    }

    const contentType =
      request.headers.get("content-type");

    if (contentType) {
      headers.set(
        "Content-Type",
        contentType
      );
    }

    const origin =
      request.headers.get("origin");

    if (origin) {
      headers.set("Origin", origin);
    }

    const body =
      request.method === "POST"
        ? await request.text()
        : undefined;

    const backendResponse = await fetch(
      `${BACKEND_API_URL.replace(/\/$/, "")}/auth/${action}`,
      {
        method: request.method,

        headers,

        body,

        cache: "no-store",

        redirect: "manual",
      }
    );

    const response = new NextResponse(
      await backendResponse.text(),
      {
        status: backendResponse.status,

        headers: {
          "Content-Type":
            backendResponse.headers.get(
              "content-type"
            ) || "application/json",

          "Cache-Control": "no-store",
        },
      }
    );

    // Forward accessToken and refreshToken cookies
    const cookies =
      backendResponse.headers.getSetCookie();

    for (const cookie of cookies) {
      response.headers.append(
        "Set-Cookie",
        cookie
      );
    }

    return response;

  } catch (error) {
    console.error(
      "Authentication proxy error:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "Unable to connect to authentication server",
      },
      {
        status: 502,
      }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  return forwardRequest(
    request,
    context
  );
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  return forwardRequest(
    request,
    context
  );
}