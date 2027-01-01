import { NextResponse } from "next/server";

const AUTH_ROUTES      = ["/login", "/sign-up"];
const PROTECTED_ROUTES = ["/dashboard", "/create-profile"];

/**
 * Decode a JWT payload without verifying the signature.
 * We only need to read the `exp` claim to check expiry on the edge.
 * Full signature verification still happens on the backend.
 */
function decodeJwtExpiry(token) {
  try {
    const base64Payload = token.split(".")[1];
    if (!base64Payload) return null;

    // atob is available in the Next.js edge runtime
    const jsonStr = atob(base64Payload.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(jsonStr);
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

/**
 * Returns true when:
 *   - token is missing / empty, OR
 *   - token is malformed (can't decode), OR
 *   - token's exp claim is in the past
 */
function isTokenExpiredOrMissing(token) {
  if (!token) return true;

  const exp = decodeJwtExpiry(token);
  if (exp === null) return true; // malformed token

  // exp is in seconds; Date.now() is in ms
  return Date.now() >= exp * 1000;
}

export function middleware(req) {
  const rawToken = req.cookies.get("access_token")?.value;
  const { pathname } = req.nextUrl;

  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const isProtectedRoute = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const tokenInvalid = isTokenExpiredOrMissing(rawToken);

  // No valid token → block dashboard access, send to login
  if (tokenInvalid && isProtectedRoute) {
    const loginUrl = new URL("/login", req.url);
    const res = NextResponse.redirect(loginUrl);
    // Clear the stale cookie so the next visit doesn't loop
    res.cookies.set("access_token", "", { maxAge: 0, path: "/" });
    return res;
  }

  // Valid token already exists → don't let them back to login/sign-up
  if (!tokenInvalid && isAuthRoute) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/sign-up",
    "/verification",
    "/forgot-password",
    "/reset-password",
    "/agreements",
    "/create-profile",
    "/dashboard",
    "/dashboard/:path*",
  ],
};
