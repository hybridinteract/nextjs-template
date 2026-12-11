import { test, expect } from "@playwright/test";
import { signIn } from "./fixtures/helpers";

// The section menu: an area's own pages (here the design system), beside the
// main menu on a laptop and behind a "pick a page" button on a phone. If it
// breaks, every page inside every area is reachable only by typing its address.

test("the side menu moves between an area's pages and stays on screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "Below 1024px the picker takes the side menu's place. The next test covers it.");
  await signIn(page);
  await page.goto("/dashboard/design");
  await expect(page.getByRole("heading", { name: "Design system", exact: true })).toBeVisible();

  const menu = page.getByRole("navigation", { name: "Design" });
  await menu.getByRole("link", { name: "Controls" }).click();
  await expect(page).toHaveURL(/\/dashboard\/design\/controls$/);
  await expect(page.getByRole("heading", { name: "Controls", exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Controls" })).toHaveAttribute("aria-current", "page");
});

test("folding the side menu is remembered after a reload", async ({ page, isMobile }) => {
  // Someone who folds it to get room for a wide table would otherwise fold it
  // again on every page load.
  test.skip(isMobile, "There is no side menu on a phone.");
  await signIn(page);
  await page.goto("/dashboard/design/foundations");
  const aside = page.locator("[data-slot='section-menu']");
  await expect(aside).toHaveAttribute("data-folded", "false");

  await page.getByRole("button", { name: "Fold the Design menu" }).click();
  await expect(aside).toHaveAttribute("data-folded", "true");
  await page.reload();
  await expect(aside).toHaveAttribute("data-folded", "true");
  await page.getByRole("button", { name: "Open the Design menu" }).click();
  await expect(aside).toHaveAttribute("data-folded", "false");
});

test("on a phone, the picker names the page and opens the area's pages", async ({ page, isMobile }) => {
  test.skip(!isMobile, "On a laptop the side menu is on screen instead.");
  await signIn(page);
  await page.goto("/dashboard/design/foundations");

  await page.getByRole("button", { name: /Pick a page in Design/ }).click();
  const sheet = page.getByRole("dialog", { name: "Pages in Design" });
  await sheet.getByRole("link", { name: "Content" }).click();
  await expect(page).toHaveURL(/\/dashboard\/design\/content$/);
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("button", { name: /Pick a page in Design/ })).toContainText("Content");
});

test("⌘K finds a page inside an area, named with its area", async ({ page }) => {
  // The main menu doesn't list an area's pages, so ⌘K is the quick way to one.
  await signIn(page);
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Search" });
  await palette.getByPlaceholder("Search pages and actions…").fill("controls");
  await expect(palette.getByRole("option", { name: "Design › Controls" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/dashboard\/design\/controls$/);
});
