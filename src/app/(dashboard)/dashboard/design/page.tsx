import { DesignHome } from "@/components/design/design-view";

export const metadata = { title: "Design system" };

/**
 * Every shared part, for whoever builds the next screen, and for Claude
 * through the build-ui skill. The title and the side menu come from
 * `design/layout.tsx`.
 *
 * In the sidebar only under `npm run dev` (`developerNavItems` in config.ts):
 * it is a reference for developers, not a screen for the people using the app.
 * It holds no real data, so it is safe at its address in production too.
 */
export default function DesignPage() {
  return <DesignHome />;
}
