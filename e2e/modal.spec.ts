import { test, expect, type Page } from "@playwright/test";
import { signIn, goToList, visibleText, portalCount } from "./fixtures/helpers";

// The Modal is the app's primary editing surface, and the two things worth
// testing about it are both invisible to jsdom: whether it actually leaves the
// DOM after its exit animation, and whether it is a side panel or a bottom sheet.

async function openDetail(page: Page) {
  await signIn(page);
  await goToList(page);
  await visibleText(page, "Widget 05").first().click();
  await expect(page.getByRole("heading", { name: "Widget 05" })).toBeVisible();
}

test("closing a modal removes it from the DOM, not just from view", async ({ page }) => {
  // This is a regression test for a real bug. Motion's
  // `onAnimationComplete` never fires in this setup, so the panel slid out of
  // sight and then stayed mounted — one stale subtree per record ever opened.
  // jsdom cannot catch it: it runs no animation, so nothing to complete.
  await openDetail(page);

  await page.getByLabel("Close").click();

  await expect(page.getByRole("heading", { name: "Widget 05" })).toBeHidden();
  await expect.poll(() => portalCount(page), { timeout: 3000 }).toBe(0);
});

test("a select opened inside a modal is on top of it, not behind it", async ({ page }) => {
  // Regression test for a bug Influen shipped from this template. The Modal
  // and every Radix popper portal to document.body, so their z-indexes compete
  // directly. The Modal sat at 100 and the poppers at 50, so a Select inside a
  // panel opened behind it and the panel swallowed the click. The control looked
  // dead. jsdom has no stacking or hit testing, so only a real browser sees it.
  // `option.click()` alone would pass even when the option is buried, because
  // Playwright clicks the element it located. `elementFromPoint` is the check.
  await openDetail(page);

  await page.getByRole("combobox", { name: "Status" }).click();
  const option = page.getByRole("option", { name: "Archived" });
  await expect(option).toBeVisible();

  const box = (await option.boundingBox())!;
  const topmostIsTheOption = await page.evaluate(
    ([x, y]: number[]) =>
      Boolean(document.elementFromPoint(x, y)?.closest("[data-slot='select-item']")),
    [box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(topmostIsTheOption).toBe(true);

  await option.click();
  await expect(page.getByRole("combobox", { name: "Status" })).toHaveText("Archived");
});

test("Escape closes a select's list inside a modal, and only the list", async ({ page }) => {
  // Radix closes its own layer on Escape and marks the key handled. The Modal
  // listened on the document too and closed as well, so the key you press to
  // back out of a dropdown threw away the whole panel. The delete confirm and
  // every popover inside a modal did the same.
  await openDetail(page);

  await page.getByRole("combobox", { name: "Status" }).click();
  await expect(page.getByRole("option", { name: "Archived" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("option", { name: "Archived" })).toBeHidden();

  // A closing panel is still visible while it slides out, so checking straight
  // away would pass either way. Wait out the exit animation, then look.
  await page.waitForTimeout(800);
  expect(await portalCount(page)).toBe(1);
  await expect(page.getByRole("heading", { name: "Widget 05" })).toBeVisible();
  await expect(page.getByRole("alertdialog")).toBeHidden();
});

test("a dirty modal will not be closed by a stray Escape", async ({ page }) => {
  await openDetail(page);
  await page.getByLabel("Name").fill("Widget 05 edited");

  await page.keyboard.press("Escape");

  await expect(page.getByRole("alertdialog")).toBeVisible();
  await expect(page.getByText("Discard your changes?")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Widget 05" })).toBeVisible();
});

test("Escape on the prompt keeps editing, and the typing survives", async ({ page }) => {
  await openDetail(page);
  await page.getByLabel("Name").fill("Widget 05 edited");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(page.getByRole("alertdialog")).toBeHidden();
  await expect(page.getByLabel("Name")).toHaveValue("Widget 05 edited");
});

test("Discard closes the panel and unmounts it", async ({ page }) => {
  await openDetail(page);
  await page.getByLabel("Name").fill("Widget 05 edited");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Discard" }).click();

  await expect(page.getByRole("heading", { name: "Widget 05" })).toBeHidden();
  await expect.poll(() => portalCount(page), { timeout: 3000 }).toBe(0);
});

test("an untouched modal closes straight away", async ({ page }) => {
  await openDetail(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Widget 05" })).toBeHidden();
});

test("Enter in a field presses the panel's Save button", async ({ page }) => {
  // The panel's body and footer sit in one <form> (Modal's `asForm`), so Enter
  // works as on any web form. Without it, Enter did nothing in 66 of Herbally
  // IP's modal forms: the fields and the Save button were in two separate boxes.
  await openDetail(page);
  await page.getByLabel("Name", { exact: true }).click();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Widget 05" }).getByText("Saved")).toBeVisible();
});

test("Tab stays inside an open panel", async ({ page }) => {
  // Without the trap, Tab walks out of the panel into the page behind it, and
  // someone on a keyboard types into a list they can't see.
  await openDetail(page);
  await page.getByLabel("Name", { exact: true }).click();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => Boolean(document.activeElement?.closest("[data-modal-panel]")));
    expect(inside, `focus after ${i + 1} Tab presses`).toBe(true);
  }
});

test("a panel opened from a panel takes Escape and Tab, and the first stays open", async ({ page }) => {
  // Both panels listen on the document. Herbally IP checked which one was on
  // top for Tab but not for Escape, so one Escape closed both.
  await openDetail(page);
  await page.getByRole("button", { name: "Open another panel" }).click();
  const top = page.getByRole("dialog", { name: "Another panel" });
  await expect(top).toBeVisible();

  await top.getByLabel("Note").click();
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  const inTop = await page.evaluate(() =>
    document.activeElement?.closest("[data-modal-panel]")?.getAttribute("aria-labelledby"),
  );
  const topLabel = await top.getAttribute("aria-labelledby");
  expect(inTop).toBe(topLabel);

  await page.keyboard.press("Escape");
  await expect(top).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Widget 05" })).toBeVisible();
});

test("the X floats outside the panel: left of a side panel, above a phone's sheet", async ({ page, isMobile }) => {
  // The X outside the panel only works with a strip of veil kept free for it.
  // If the panel grew over that strip, the X would sit on the panel's own
  // content, or off the screen, and there'd be no way to tap it.
  await openDetail(page);
  const dialog = page.getByRole("dialog");
  // Measured once the panel stops moving: it is still sliding in when it first
  // appears, and an X on a rising sheet is on the screen too easily.
  let lastY = Number.NaN;
  const settled = async () => {
    const y = Math.round((await dialog.boundingBox())!.y);
    const still = y === lastY;
    lastY = y;
    return still;
  };
  await expect.poll(settled).toBe(true);
  const panel = (await dialog.boundingBox())!;
  const close = (await page.getByLabel("Close").boundingBox())!;

  if (isMobile) {
    expect(close.y + close.height, "the X ends above the sheet").toBeLessThan(panel.y);
    expect(close.y, "the X is on the screen").toBeGreaterThanOrEqual(0);
    expect(close.x + close.width / 2, "the X is centred").toBeCloseTo(panel.x + panel.width / 2, 0);
  } else {
    expect(close.x + close.width, "the X ends before the panel starts").toBeLessThan(panel.x);
    expect(close.x, "the X is on the screen").toBeGreaterThanOrEqual(0);
  }
  await page.getByLabel("Close").click();
  await expect(dialog).toBeHidden();
});

test("at 700px, a small tablet, the panel is a sheet, like the rest of the phone layout", async ({ page, isMobile }) => {
  // Below 768px the app is a phone: tab bar, top bar. The panel's layout once
  // switched at 640px and its animation at 768px, so in between a side panel
  // rose from the bottom. Both must switch at the same width.
  test.skip(isMobile, "The phone project already runs below 640px.");
  await page.setViewportSize({ width: 700, height: 900 });
  await openDetail(page);
  const panel = page.getByRole("dialog");
  // Polled: the sheet is still rising when it first appears.
  const bottomEdge = async () => {
    const box = (await panel.boundingBox())!;
    return Math.round(box.y + box.height);
  };
  await expect.poll(bottomEdge, { message: "the sheet sits on the bottom edge" }).toBe(900);
  expect((await panel.boundingBox())!.width, "the sheet spans the screen").toBeGreaterThanOrEqual(699);
});
