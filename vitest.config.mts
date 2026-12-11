import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/**
 * Unit and component tests.
 *
 * Two layers of testing, and this is the fast one. The other is Playwright
 * (`npm run test:e2e`) — see `docs/rules/16-testing.md` for what belongs where.
 * The short version: if the assertion depends on a real layout, a real animation
 * or a real network round trip, jsdom cannot see it and it belongs in Playwright.
 *
 * Vite reads the `@/*` alias from tsconfig (`resolve.tsconfigPaths`), so there is
 * no second copy of the path map to keep in step.
 *
 * `.mts` because this file is ESM and the package is CommonJS (`ncube.js` uses
 * `require`, so there is no `"type": "module"`). As `.ts`, Vite warns about the mix.
 */
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // e2e/ is Playwright's. Running its specs here would fail confusingly:
    // both define `test`, and Playwright's needs a browser.
    exclude: ["node_modules", ".next", "e2e"],
  },
});
