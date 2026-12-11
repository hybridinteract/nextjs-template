import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { logger } from "@/lib/utilities/logger";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearSessionCookies,
  renewSession,
  setSessionCookies,
} from "@/lib/auth/session-cookies";

function fetchMe(accessToken: string): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
}

async function relay(backendRes: Response): Promise<NextResponse> {
  return NextResponse.json(await backendRes.json(), { status: backendRes.status });
}

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  try {
    if (accessToken) {
      const backendRes = await fetchMe(accessToken);
      if (backendRes.status !== 401) return relay(backendRes);
    }

    // No access token, or one the backend refused: renew once with the refresh token.
    const tokens = refreshToken ? await renewSession(refreshToken) : null;
    if (!tokens) {
      // Clear them. While an access cookie exists the proxy treats this browser
      // as signed in, and /login bounces straight back to a dashboard with
      // nobody in it, no name and no sign-out.
      clearSessionCookies(cookieStore);
      return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
    }

    // Both tokens. Keeping only the access token signed the person out at the
    // next renewal, because the backend had already retired the old refresh token.
    setSessionCookies(cookieStore, tokens);
    return relay(await fetchMe(tokens.access_token));
  } catch (error) {
    // The backend is down or answered with something that isn't JSON. Not a
    // reason to sign anyone out, so the cookies stay, and the dashboard says
    // it can't reach the server (ServerUnreachable).
    logger.error("GET /api/auth/me could not reach the backend", error);
    return NextResponse.json({ detail: "The server could not be reached" }, { status: 503 });
  }
}
