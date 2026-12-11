// Where sign-in lands when there is nowhere to go back to. ROUTES.home in
// app/(dashboard)/config.ts, written out because lib/ never imports from app/.
const DEFAULT_AFTER_SIGN_IN = "/dashboard";

// Stands in for this app's own address. A `.invalid` host can never be real, so
// an address that resolves anywhere else really is someone else's site.
const OWN_ORIGIN = "https://app.invalid";

/**
 * Where to go after signing in: the `?redirect=` that the proxy or the
 * session-expired dialog put on the sign-in address. From Herbally IP.
 *
 * Only a path inside this app is followed, and the browser's own address
 * parser decides that, not a look at the first characters. It reads `//evil`,
 * `/\evil` and `/<tab>/evil` (it deletes tabs and newlines first) as another
 * host, so a link to our sign-in page carrying any of them would send someone
 * to another site the moment they signed in.
 */
export function safeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith("/")) return DEFAULT_AFTER_SIGN_IN;
  let url: URL;
  try {
    url = new URL(raw, OWN_ORIGIN);
  } catch {
    // Not an address at all, like "//" on its own: there is nowhere to follow.
    return DEFAULT_AFTER_SIGN_IN;
  }
  if (url.origin !== OWN_ORIGIN) return DEFAULT_AFTER_SIGN_IN;
  return `${url.pathname}${url.search}${url.hash}`;
}
