import { test, expect, type Page } from "@playwright/test";
import { signIn, goToList, visibleText } from "./fixtures/helpers";

// DataView's Columns button: hide a column, or freeze one at the left edge. A
// laptop-only control, since a phone shows cards. Only a real browser lays out
// a sticky cell, so jsdom can't test any of this.

test.skip(({ isMobile }) => isMobile, "Phones show cards, and the Columns button is hidden there.");

async function openColumns(page: Page) {
  await page.getByRole("button", { name: /^Columns/ }).click();
  return page.getByRole("dialog");
}

function header(page: Page, name: string) {
  return page.getByRole("columnheader", { name, exact: true });
}

test("a hidden column stays hidden after a reload, and Reset brings it back", async ({ page }) => {
  // The choice is saved in the browser. If it were lost on reload, someone who
  // hid three columns to fit a list would do it again on every visit.
  await signIn(page);
  await goToList(page);
  await expect(header(page, "Price")).toBeVisible();

  const menu = await openColumns(page);
  await menu.getByRole("checkbox", { name: "Price" }).click();
  await expect(header(page, "Price")).toHaveCount(0);

  await page.reload();
  await expect(visibleText(page, "Widget 05").first()).toBeVisible();
  await expect(header(page, "Price")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Columns/ })).toContainText("1 hidden");

  const again = await openColumns(page);
  await again.getByRole("button", { name: "Reset to the page's columns" }).click();
  await expect(header(page, "Price")).toBeVisible();
});

test("a column marked hideable: false can't be hidden", async ({ page }) => {
  await signIn(page);
  await goToList(page);
  const menu = await openColumns(page);
  await expect(menu.getByRole("checkbox", { name: "Name" })).toBeDisabled();
});

test("a frozen column stays at the left edge while the table scrolls sideways", async ({ page }) => {
  // The point of freezing: the record's name stays in view while you read the
  // columns far to the right. The fixture's table fits a laptop, so its box is
  // narrowed here to make it scroll. A narrower window wouldn't do it: below
  // 1024px the sidebar goes and the table gets more room, not less.
  await signIn(page);
  await goToList(page);
  await expect(visibleText(page, "Widget 05").first()).toBeVisible();

  const container = page.locator("[data-slot='table-container']:visible");
  await container.evaluate((el) => (el.style.width = "420px"));
  const scrollable = await container.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(scrollable, "the table is wider than its box").toBeGreaterThan(50);
  // A frozen column learns its neighbours' new widths one frame after a resize
  // (a ResizeObserver, then a render). Measured inside that frame, it was 12px
  // off and the test failed about one run in ten under the full suite.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

  // Positions are measured from the table's own left edge, so the page moving
  // around it can't count.
  const fromTableEdge = async (name: string) => {
    const box = (await container.boundingBox())!;
    return (await header(page, name).boundingBox())!.x - box.x;
  };
  const nameBefore = await fromTableEdge("Name");
  const statusBefore = await fromTableEdge("Status");
  await container.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));

  // Name has not moved. Status, not frozen, scrolled left under it.
  await expect.poll(() => fromTableEdge("Status")).toBeLessThan(statusBefore);
  expect(await fromTableEdge("Name")).toBeCloseTo(nameBefore, 0);

  // And nothing scrolled over Name: the cell itself is on top at its centre.
  const name = (await header(page, "Name").boundingBox())!;
  const onTop = await page.evaluate(
    ([x, y]: number[]) => document.elementFromPoint(x, y)?.closest("th")?.textContent ?? "",
    [name.x + name.width / 2, name.y + name.height / 2],
  );
  expect(onTop).toContain("Name");
});

test("pinning a column from the menu moves it beside the frozen ones", async ({ page }) => {
  // A frozen column further right would stick over the ones before it, so the
  // table draws every frozen column first.
  await signIn(page);
  await goToList(page);
  const menu = await openColumns(page);
  await menu.getByRole("button", { name: "Pin Due to the left" }).click();
  await page.keyboard.press("Escape");

  const headers = await page.getByRole("columnheader").allTextContents();
  const named = headers.map((text) => text.trim()).filter(Boolean);
  expect(named.slice(0, 2)).toEqual(["Name", "Due"]);
  await expect(header(page, "Due")).toHaveAttribute("data-frozen", "");
});
