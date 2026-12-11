import { test, expect } from "@playwright/test";
import { signIn, visibleText } from "./fixtures/helpers";

// The design page is what people and Claude copy from. If a shared part breaks,
// or the page overflows a phone, every screen built from it inherits the fault.

const DESIGN_PAGES: [path: string, headings: string[]][] = [
  ["/dashboard/design/foundations", ["Colour", "Type", "Shape and size", "Motion"]],
  ["/dashboard/design/controls", ["Buttons", "Fields", "Status", "Feedback"]],
  ["/dashboard/design/content", ["Cards", "Data", "Empty states", "Dialogs"]],
  ["/dashboard/design/tables", ["Try it"]],
];

test("the design pages show every section, and their dialogs open", async ({ page }) => {
  await signIn(page);
  for (const [path, headings] of DESIGN_PAGES) {
    await page.goto(path);
    for (const heading of headings) {
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    }
  }

  await page.goto("/dashboard/design/content");
  await page.getByRole("button", { name: "Centred" }).click();
  const dialog = page.getByRole("dialog", { name: "New order" });
  await expect(dialog).toBeVisible();

  // Its X floats above it, in the middle, on a laptop and a phone alike.
  // Polled: the dialog is still rising when it first appears.
  const close = dialog.getByLabel("Close");
  const gapAbove = async () => (await dialog.boundingBox())!.y - ((await close.boundingBox())!.y + 44);
  await expect.poll(gapAbove).toBeGreaterThan(0);
  const box = (await dialog.boundingBox())!;
  const x = (await close.boundingBox())!;
  expect(x.x + x.width / 2).toBeCloseTo(box.x + box.width / 2, 0);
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

test("the Tables page is a working list: search, paging and the row's panel", async ({ page }) => {
  // It's where someone sees what DataView does before building a list. If its
  // sample rows stopped filtering or paging, the demo would show a broken list.
  await signIn(page);
  await page.goto("/dashboard/design/tables");
  await expect(page.getByText("Page 1 of 4").first()).toBeVisible();

  await page.getByPlaceholder("Search orders or customers…").fill("ORD-1050");
  await expect(visibleText(page, "ORD-1050")).toHaveCount(1);
  await expect(visibleText(page, "ORD-1042")).toHaveCount(0);

  await visibleText(page, "ORD-1050").first().click();
  await expect(page.getByRole("dialog", { name: "ORD-1050" })).toBeVisible();
});
