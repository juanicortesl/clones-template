import { StatusCodes } from "http-status-codes";
import type { MiddlewareConfig, NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { nf } from "./lib/utils/types";
import { SITES } from "./lib/config";

export const config: MiddlewareConfig = {
  matcher: [
    // Match all paths except Next.js assets and avatars
    "/((?!_next/static|_next/image|favicon.ico|avatars/).*)",
  ],
};

export function middleware(request: NextRequest): NextResponse {
  return addCorsHeaders(getResponse(request));
}

function getResponse(request: NextRequest): NextResponse {
  // Handle CORS preflight requests
  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: StatusCodes.NO_CONTENT });
  }
  if (request.nextUrl.pathname === `/health-check`) {
    return NextResponse.next();
  }

  const DEPLOYED_SITE = process.env["DEPLOYED_SITE"];
  if (DEPLOYED_SITE) {
    return rewritePath(request, DEPLOYED_SITE);
  }

  const subdomain = getSubdomain(request.headers.get(`host`));
  if (!subdomain) {
    return NextResponse.next();
  }

  return rewritePath(request, subdomain);
}

function getSubdomain(host: string | null): string | null {
  if (!host) {
    return null;
  }

  const hostWithoutPort = nf(host.split(":")[0]);
  const firstPart = nf(hostWithoutPort.split(".")[0]);

  if (SITES.includes(firstPart)) {
    return firstPart;
  }

  return null;
}

// Helper function to add CORS headers to a response
function addCorsHeaders(response: NextResponse): NextResponse {
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization",
  );
  return response;
}

function rewritePath(request: NextRequest, subdomain: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = `/sites/${subdomain}${url.pathname}`;
  return NextResponse.rewrite(url);
}
