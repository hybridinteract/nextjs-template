import { test, expect } from "@playwright/test";
import { signIn } from "./fixtures/helpers";

// The design page is what people and Claude copy from. If a shared part breaks,
// or the page overflows a phone, every screen built from it inherits the fault.

const DESIGN_PAGES: [path: string, headings: string[]][] = [
  ["/dashboard/design/foundations", ["Colour", "Type"]],
  ["/dashboard/design/controls", ["Buttons", "Fields", "Status", "Feedback"]],
  ["/dashboard/design/content", ["Data", "Dialogs"]],
];

test("the design pages show every section, and their dialogs open", async ({ page }) => {
  await signIn(page);
  for (const [path, headings] of DESIGN_PAGES) {
    await page.goto(path);
    for (const heading of headings) {
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    }
  }

  await page.getByRole("button", { name: "Centred" }).click();
  await expect(page.getByRole("dialog", { name: "New order" })).toBeVisible();
});

test("the design pages never scroll sideways", async ({ page }) => {
  await signIn(page);
  for (const [path, headings] of [["/dashboard/design", ["Basics"]] as const, ...DESIGN_PAGES]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: headings[0], exact: true })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});

test("a toast raised on the dashboard shows", async ({ page }) => {
  // The toaster lives in AppProviders, which each signed-in layout mounts. This
  // is the check that the dashboard's copy is there.
  await signIn(page);
  await page.goto("/dashboard/design/controls");
  await page.getByRole("button", { name: "Success", exact: true }).click();
  await expect(page.getByText("Order created")).toBeVisible();
});
