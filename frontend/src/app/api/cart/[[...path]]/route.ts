import type {
  NextRequest,
} from "next/server";

import {
  proxyCommerceRequest,
} from "@/lib/commerce-proxy";

interface RouteContext {
  params: Promise<{
    path?: string[];
  }>;
}

async function handler(
  request: NextRequest,
  context: RouteContext
) {
  const { path = [] } =
    await context.params;

  return proxyCommerceRequest(
    request,

    "cart",

    path
  );
}

export {
  handler as GET,
  handler as POST,
  handler as PATCH,
  handler as DELETE,
};