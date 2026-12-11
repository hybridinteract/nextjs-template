import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/utilities/logger";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearSessionCookies,
  renewSession,
  setSessionCookies,
  type SessionTokens,
} from "@/lib/auth/session-cookies";

// Routes that require authentication
const PROTECTED_PREFIXES = ["/dashboard", "/settings", "/profile"];

// Routes only for unauthenticated users
const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

// Post-login redirect default
const DEFAULT_DASHBOARD = "/dashboard";

// Backend origin for the API proxy. Next has no /api/v1/* routes of its own —
// this proxy rewrites those requests to the real backend after attaching the
// token, which is what keeps the browser same-origin (see lib/api-client.ts).
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Headers a backend uses to decide "who is calling" — they feed rate limits and
// the audit trail. A browser can set these on a fetch, and this proxy copies
// incoming headers wholesale, so they are stripped here and left for the real
// proxy to write. A deployed nginx overwrites them anyway
// (proxy_set_header X-Real-IP $remote_addr), but the API must not depend on an
// nginx it might not be behind.
const SPOOFABLE_HOP_HEADERS = [
  "x-real-ip",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-forwarded-port",
  "forwarded",
];

function signInRedirect(request: NextRequest): NextResponse {
  const loginUrl = new URL("/login", request.url);
  // The query too, so a filtered list comes back filtered. safeRedirect on the
  // sign-in page checks the whole thing stays inside this app.
  const { pathname, search } = request.nextUrl;
  loginUrl.searchParams.set("redirect", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

/**
 * A page load with no access cookie but a refresh token: renew here, before
 * the page renders. The access cookie lasts as long as its token (2 hours on
 * the backend template) and the refresh token 7 days, so without this a reload
 * after a long break asked for the password again, and the page's first
 * requests would race each other to spend the same refresh token.
 */
async function renewOrSignIn(request: NextRequest, refreshToken: string): Promise<NextResponse> {
  let tokens: SessionTokens | null;
  try {
    tokens = await renewSession(refreshToken);
  } catch (error) {
    // Backend unreachable. Keep the refresh token to try again once it is back.
    logger.error("proxy: could not renew the session", error);
    return signInRedirect(request);
  }

  if (!tokens) {
    // The backend refused the refresh token, so drop it.
    const redirect = signInRedirect(request);
    clearSessionCookies(redirect.cookies);
    return redirect;
  }

  const response = NextResponse.next();
  setSessionCookies(response.cookies, tokens);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  // ── API proxy: attach the token and forward to the backend ────────────────
  if (pathname.startsWith("/api/v1/")) {
    if (!accessToken) {
      return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
    }
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("Authorization", `Bearer ${accessToken}`);
    for (const header of SPOOFABLE_HOP_HEADERS) requestHeaders.delete(header);

    // rewrite(), not next(). There is no /api/v1/* route in this app, so next()
    // falls through to a 404 and the token never reaches the backend.
    const target = new URL(`${pathname}${search}`, BACKEND_URL);
    return NextResponse.rewrite(target, { request: { headers: requestHeaders } });
  }

  // ── Route protection: redirect to login if not authenticated ─────────────
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  if (isProtected && !accessToken) {
    return refreshToken ? renewOrSignIn(request, refreshToken) : signInRedirect(request);
  }

  // ── Auth route guard: redirect logged-in users away from login page ───────
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
  if (isAuthRoute && accessToken) {
    return NextResponse.redirect(new URL(DEFAULT_DASHBOARD, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
