import type { NextResponse } from "next/server";

/**
 * The session cookies, written in one place.
 *
 * Four places write them: the sign-in and refresh handlers, `/api/auth/me`
 * when the access token has run out, and `proxy.ts` when a page loads after
 * the access cookie has gone. Each used to write them by hand, and `/me` kept
 * only the new access token. The backend retires a refresh token the moment it
 * is used, so dropping the new one signed the person out at the next renewal.
 * Herbally IP found it (Dec 2026).
 *
 * Server-only. Route handlers and the proxy import it by path, never through
 * the `@/lib/auth` barrel, which is client code.
 */

/** A route handler's cookie store and the proxy's response both have these two. */
type CookieJar = Pick<NextResponse["cookies"], "set" | "delete">;

export interface SessionTokens {
  access_token: string;
  refresh_token: string;
  /** Seconds until the access token expires. */
  expires_in: number;
}

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

// The backend doesn't say when a refresh token expires, so this is the backend
// template's default, JWT_REFRESH_TOKEN_EXPIRE_DAYS=7. If a backend's is
// shorter, the cookie outlives the token and the backend refuses it, which ends
// the session the same way.
const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** Check the backend's token answer before trusting it. Throws on a bad shape. */
export function parseSessionTokens(body: unknown): SessionTokens {
  const tokens = body as Partial<SessionTokens> | null;
  const accessOk = typeof tokens?.access_token === "string";
  const refreshOk = typeof tokens?.refresh_token === "string";
  const expiresOk = typeof tokens?.expires_in === "number" && tokens.expires_in > 0;
  if (!tokens || !accessOk || !refreshOk || !expiresOk) {
    throw new Error("The backend's token response is missing access_token, refresh_token or expires_in");
  }
  return tokens as SessionTokens;
}

export function setSessionCookies(jar: CookieJar, tokens: SessionTokens): void {
  const base = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  // The access cookie lives exactly as long as the token in it, so a missing
  // access cookie always means "renew", never "send an expired token".
  jar.set(ACCESS_COOKIE, tokens.access_token, { ...base, maxAge: tokens.expires_in });
  jar.set(REFRESH_COOKIE, tokens.refresh_token, { ...base, maxAge: REFRESH_MAX_AGE_SECONDS });
}

export function clearSessionCookies(jar: CookieJar): void {
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

/**
 * Trade a refresh token for a new pair.
 *
 * `null` means the backend refused it (unknown, used, expired, or the account
 * is no longer active), so the session is over. Anything else that goes wrong
 * throws: an unreachable backend is not a reason to sign anyone out.
 */
export async function renewSession(refreshToken: string): Promise<SessionTokens | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Session refresh failed with status ${res.status}`);
  return parseSessionTokens(await res.json());
}
