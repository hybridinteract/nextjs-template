import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { APP_NAME } from "@/lib/brand";
import "./globals.css";

// The three faces of the design system, loaded once. Geist for everything you
// read and type. Bricolage Grotesque for headings and big numbers, never in a
// table, a form or a label. Geist Mono for IDs. See docs/rules/18-design-system.md.
//
// Rebranding: swap the faces here and keep the three variable names, which
// globals.css reads. See docs/REBRAND.md.
const sansFace = Geist({
  variable: "--font-sans-face",
  subsets: ["latin"],
});

// The optical-size axis draws the big headlines tighter and the 17px card
// titles a little wider, which is most of why they look set rather than
// scaled. It has no italic: emphasis in a heading is colour.
const displayFace = Bricolage_Grotesque({
  variable: "--font-display-face",
  subsets: ["latin"],
  axes: ["opsz"],
});

const monoFace = Geist_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Built with the Hybrid Interactive Next.js template",
  // Installable: see src/app/manifest.ts. There is no service worker — read
  // docs/rules/17-pwa-and-offline.md before adding one.
  manifest: "/manifest.webmanifest",
  applicationName: APP_NAME,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  // Matches the manifest's theme_color, per theme, so the browser and OS chrome
  // do not flash the wrong colour on load.
  themeColor: [
    // The page colours, --background in globals.css. Change with them.
    { media: "(prefers-color-scheme: light)", color: "#f4f6fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e17" },
  ],
  // Lets the app paint into the safe areas on a notched phone. The Modal's
  // bottom sheet already pads for the home indicator with env(safe-area-inset-*).
  viewportFit: "cover",
};

/**
 * Fonts, metadata and the providers every route needs. Nothing else.
 *
 * Query, toasts, the loading overlay and the session dialog are not here. The
 * (auth) and (dashboard) layouts mount them through <AppProviders>, so the public
 * site never downloads them. See components/providers/app-providers.tsx.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables sit on <html>, not <body>, because globals.css reads
    // them there to set the page font.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sansFace.variable} ${displayFace.variable} ${monoFace.variable}`}
    >
      <body>
        {/* Here, not in a group's layout, because the public site needs it
            too. Its class has to be on <html> before the first paint, or the
            page flashes the wrong theme. */}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
