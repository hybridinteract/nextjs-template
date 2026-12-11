import { describe, expect, it } from "vitest";
import { parseSessionTokens, setSessionCookies } from "./session-cookies";

type Written = { name: string; value: string; maxAge?: number };

function fakeJar() {
  const written: Written[] = [];
  return {
    written,
    set: ((name: string, value: string, options?: { maxAge?: number }) => {
      written.push({ name, value, maxAge: options?.maxAge });
    }) as never,
    delete: (() => undefined) as never,
  };
}

describe("session cookies", () => {
  // If this breaks, the access cookie outlives its token: the proxy lets a page
  // through with an expired token, and every request on it fails as signed out.
  it("keep the access cookie exactly as long as the token in it", () => {
    const jar = fakeJar();
    setSessionCookies(jar, { access_token: "a", refresh_token: "r", expires_in: 900 });
    expect(jar.written).toEqual([
      { name: "access_token", value: "a", maxAge: 900 },
      { name: "refresh_token", value: "r", maxAge: 60 * 60 * 24 * 7 },
    ]);
  });

  // If this breaks, a backend that changed its token answer writes "undefined"
  // into the cookies, and sign-in seems to work until the first request.
  it("refuse a token answer without both tokens and a lifetime", () => {
    expect(() => parseSessionTokens({ access_token: "a", refresh_token: "r" })).toThrow(/expires_in/);
    expect(() => parseSessionTokens({ access_token: "a", expires_in: 900 })).toThrow();
    expect(() => parseSessionTokens(null)).toThrow();
    expect(parseSessionTokens({ access_token: "a", refresh_token: "r", expires_in: 900 }).expires_in).toBe(900);
  });
});
