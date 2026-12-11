import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { logger } from "@/lib/utilities/logger";
import {
  REFRESH_COOKIE,
  clearSessionCookies,
  renewSession,
  setSessionCookies,
  type SessionTokens,
} from "@/lib/auth/session-cookies";

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (!refreshToken) {
    return NextResponse.json({ detail: "No refresh token" }, { status: 401 });
  }

  let tokens: SessionTokens | null;
  try {
    tokens = await renewSession(refreshToken);
  } catch (error) {
    // The backend is down. The cookies stay, so the next try can still renew.
    logger.error("POST /api/auth/refresh could not reach the backend", error);
    return NextResponse.json({ detail: "The server could not be reached" }, { status: 503 });
  }
  if (!tokens) {
    // The backend refused it, so the session is over.
    clearSessionCookies(cookieStore);
    return NextResponse.json({ detail: "Session expired" }, { status: 401 });
  }

  setSessionCookies(cookieStore, tokens);
  return NextResponse.json({ success: true });
}
