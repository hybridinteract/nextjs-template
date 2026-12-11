import { describe, expect, it } from "vitest";
import { errorDigest } from "./error-digest";

describe("errorDigest", () => {
  it("reads the digest Next.js puts on a server error", () => {
    // Breaks in production if it fails: the error pages stop showing the digest, the only
    // handle that ties a user's report to a server log line (docs/rules/15).
    const error = Object.assign(new Error("boom"), { digest: "1234567890" });
    expect(errorDigest(error)).toBe("1234567890");
  });

  it("is undefined for an Error without one", () => {
    // A client-side throw has no digest; the boundary must show none rather than "undefined".
    expect(errorDigest(new Error("boom"))).toBeUndefined();
  });

  it("does not throw on values a Client Component may throw", () => {
    // Breaks in production if it fails: the error boundary itself crashes on a thrown string
    // or null, and the person gets a blank screen instead of "Try again".
    for (const thrown of [null, undefined, "boom", 42, { digest: "not an Error" }]) {
      expect(errorDigest(thrown)).toBeUndefined();
    }
  });
});
