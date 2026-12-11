import { ViewTransition } from "react";
import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/layout/brand-mark";
import { PageGlow } from "@/components/layout/page-glow";
import { AppProviders } from "@/components/providers/app-providers";
import { AUTH_WIDTH } from "./auth-width";

// Search engines should never list a sign-in page, and once anything public
// links here they will find it. Unlike a robots.txt block, noindex keeps the
// address itself out of the results too.
export const metadata: Metadata = { robots: { index: false } };

/**
 * Sign-in: the page under the glow, with the logo at the top. It is a door, not
 * a page of the public site, so it has no site menu.
 *
 * Sign-in fires a mutation and raises toasts, so this half needs the query
 * client and the toaster. The public site does not. See app-providers.tsx.
 *
 * Signing in leaves this layout for the console's. React's <ViewTransition>
 * keeps a picture of the sign-in and fades it out (`sign-in-out` in
 * globals.css) while the console fades in (`console-in`, dashboard layout).
 * Without it the sign-in vanishes in one frame.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <ViewTransition exit="sign-in-out" default="none">
        <div className="relative grid min-h-dvh grid-rows-[auto_1fr] overflow-clip bg-background">
          <PageGlow />
          <div className={cn(AUTH_WIDTH, "relative flex h-16 items-center")}>
            <BrandMark />
          </div>
          {children}
        </div>
      </ViewTransition>
    </AppProviders>
  );
}
