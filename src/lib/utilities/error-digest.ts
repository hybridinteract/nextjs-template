/**
 * The digest Next.js gives an error thrown on the server, or `undefined`.
 *
 * An error boundary receives whatever was thrown. A Server Component's error arrives as an
 * `Error` carrying `digest`, but a Client Component can throw anything, `null` included, so
 * reading `error.digest` directly could crash the boundary that is meant to catch the crash.
 * See `docs/rules/15-errors-and-boundaries.md`.
 */
export function errorDigest(error: unknown): string | undefined {
  if (!(error instanceof Error) || !("digest" in error)) return undefined;
  return typeof error.digest === "string" ? error.digest : undefined;
}
