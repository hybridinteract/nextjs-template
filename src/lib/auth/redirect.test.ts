import { describe, expect, it } from "vitest";
import { safeRedirect } from "./redirect";

// If this breaks, a link to our sign-in page with ?redirect=//evil.example
// sends someone to another site the moment they sign in.
describe("safeRedirect", () => {
  it("follows a path inside the app, query and all", () => {
    expect(safeRedirect("/dashboard/orders?status=open")).toBe("/dashboard/orders?status=open");
  });

  it("falls back to the dashboard when there is no redirect", () => {
    expect(safeRedirect(null)).toBe("/dashboard");
    expect(safeRedirect("")).toBe("/dashboard");
  });

  it("refuses anything that leaves the app", () => {
    expect(safeRedirect("https://evil.example/")).toBe("/dashboard");
    expect(safeRedirect("//evil.example/")).toBe("/dashboard");
    expect(safeRedirect("/\\evil.example/")).toBe("/dashboard");
    expect(safeRedirect("javascript:alert(1)")).toBe("/dashboard");
    expect(safeRedirect("//")).toBe("/dashboard");
  });

  // If this breaks, ?redirect=%2F%09%2Fevil.example gets past the check: the
  // browser deletes the tab, and "//evil.example" is another site.
  it("refuses a tab or a newline the browser would delete", () => {
    expect(safeRedirect("/\t/evil.example/")).toBe("/dashboard");
    expect(safeRedirect("/\n/evil.example/")).toBe("/dashboard");
  });
});
