import { test, expect } from "@playwright/test";
import { goToList, signIn } from "./fixtures/helpers";

// The auth chain is the one thing in this template that was broken for months
// without anyone noticing, because it fails identically to "the backend is down".
// These are the checks that would have caught it.

test("an unauthenticated visit to /dashboard bounces to login, carrying the way back", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?redirect=%2Fdashboard/);
});

test("the login form validates before it calls anything", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid email address")).toBeVisible();
});

test("signing in reaches the dashboard", async ({ page }) => {
  await signIn(page);
});

test("signing in fetches the user once, so the sidebar has its menu at once", async ({ page }) => {
  // useLogin fetches /me before it moves to the dashboard, so the sidebar draws
  // its menu on the first paint. (auth) and (dashboard) each mount their own
  // AppProviders, so that only works because QueryProvider keeps one client per
  // tab. With a client per layout, the dashboard starts empty and fetches /me
  // again. Influen has that bug.
  let meCalls = 0;
  page.on("request", (req) => {
    if (new URL(req.url()).pathname === "/api/auth/me") meCalls += 1;
  });

  await signIn(page);
  await page.waitForLoadState("networkidle");
  expect(meCalls).toBe(1);
});

test("signing out does not tell you your session ended", async ({ page, isMobile }) => {
  // Regression test for a bug Influen shipped from this template. Logout drops
  // the cookies and clears the query cache while the dashboard is still mounted.
  // Live queries refetch, get 401s, and each one raised "Your session has ended"
  // on the login page, at someone who had just chosen to leave.
  test.skip(isMobile, "The user menu is inside the nav sheet on a phone. The flag logic is the same.");
  await signIn(page);
  await goToList(page);

  await page.getByRole("button", { name: /test@example\.com/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  // Sign out asks first, so a stray tap doesn't throw away a half-filled form.
  await page.getByRole("alertdialog", { name: "Sign out?" }).getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();

  // The 401s land a beat after the navigation, so give them time to arrive.
  // Nothing to wait *for* here: the test is that nothing shows up.
  await page.waitForTimeout(1500);
  await expect(page.getByText("Your session has ended")).toHaveCount(0);
});

test("signing out revokes the session on the backend, not just in the browser", async ({ page, isMobile }) => {
  // Deleting the cookies signs you out of this browser. The refresh token is
  // what keeps a session alive for 7 days, and until 30 Sep 2026 the logout
  // route never sent it, so a copied token still worked after sign-out.
  test.skip(isMobile, "The user menu is inside the nav sheet on a phone. The route is the same.");
  await signIn(page);
  const cookies = await page.context().cookies();
  const refreshToken = cookies.find((c) => c.name === "refresh_token")?.value;
  expect(refreshToken).toBeTruthy();

  await page.getByRole("button", { name: /test@example\.com/ }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  // Sign out asks first, so a stray tap doesn't throw away a half-filled form.
  await page.getByRole("alertdialog", { name: "Sign out?" }).getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);

  // Put the old token back, the way someone who copied it would, and try it.
  await page.context().addCookies([{ name: "refresh_token", value: refreshToken!, url: page.url() }]);
  const res = await page.request.post("/api/auth/refresh");
  expect(res.status()).toBe(401);
});

test("an authenticated API call reaches the backend through the proxy", async ({ page }) => {
  // The bug: the client called the backend origin directly, so the httpOnly
  // cookie never travelled and this 404'd or 401'd. Same-origin is the fix, and
  // this is what proves it.
  await signIn(page);

  const res = await page.request.get("/api/v1/auth/me");
  expect(res.status()).toBe(200);
  expect((await res.json()).email).toBe("test@example.com");
});

test("an unknown route renders the not-found boundary, not a blank page", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByText("Page not found")).toBeVisible();
});

async function refreshCookie(page: import("@playwright/test").Page): Promise<string | undefined> {
  return (await page.context().cookies()).find((c) => c.name === "refresh_token")?.value;
}

test("a reload after the access cookie runs out stays signed in", async ({ page }) => {
  // The access cookie lasts 2 hours, the refresh token 7 days. The proxy used
  // to send anyone without an access cookie to sign-in, so coming back after
  // lunch asked for the password though the session was still good.
  await signIn(page);
  const before = await refreshCookie(page);
  await page.context().clearCookies({ name: "access_token" });

  await page.goto("/dashboard/design/tables");
  await expect(page).toHaveURL(/\/dashboard\/design\/tables$/);
  await expect(page.getByRole("heading", { name: "Tables" })).toBeVisible();
  // The proxy renewed it, and kept the new refresh token: the backend retires the old one.
  expect(await refreshCookie(page)).not.toBe(before);
});

test("/me renews a run-out session and keeps the new refresh token", async ({ page }) => {
  // /me used to answer 401 with no access cookie, and after a renewal it kept
  // only the new access token. The backend had already retired the old refresh
  // token, so the next renewal failed and signed the person out.
  await signIn(page);
  await page.context().clearCookies({ name: "access_token" });

  const me = await page.request.get("/api/auth/me");
  expect(me.status()).toBe(200);
  const renewed = await page.request.post("/api/auth/refresh");
  expect(renewed.status(), "the refresh token /me saved still works").toBe(200);
});

test("signing in goes back to the page you were on, query and all", async ({ page }) => {
  // The proxy and the session dialog both put ?redirect= on the sign-in page,
  // and sign-in used to ignore it and land on the dashboard every time.
  await page.goto("/dashboard/design/tables?orders.q=ORD-1050");
  await expect(page).toHaveURL(/\/login\?redirect=/);
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Password").fill("hunter2");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard\/design\/tables\?orders\.q=ORD-1050$/);
});

test("a server that can't be reached says so, and Try again recovers", async ({ page }) => {
  // The dashboard used to ignore a failed /me and stay an empty shell, with no
  // name, no menu and no way out. A 503 is the server, not the session.
  await signIn(page);
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ status: 503, contentType: "application/json", body: '{"detail":"The server could not be reached"}' }),
  );
  await page.goto("/dashboard/design/tables");
  await expect(page.getByRole("alert").filter({ hasText: "Can't reach the server" })).toBeVisible();
  await expect(page.getByText("Your session has ended")).toHaveCount(0);

  await page.unroute("**/api/auth/me");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "Tables" })).toBeVisible();
});
