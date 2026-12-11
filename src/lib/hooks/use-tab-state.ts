"use client";

import { useCallback } from "react";
import { useSearchParams, usePathname } from "next/navigation";

interface Tab {
  key: string;
}

interface UseTabStateOptions {
  tabs: Tab[];
  defaultTab?: string;
  paramName?: string;
}

/**
 * Tab selection, held in the URL rather than in component state.
 *
 * There is deliberately **no local state here**. The query string is the only
 * source of truth, so back/forward work, a tab is shareable by link, and there is
 * no second copy to fall out of step with the URL. Reading `useSearchParams`
 * makes it reactive, so an external URL change (a browser Back, a link from a
 * notification) just re-renders with the new tab.
 *
 * Needs dynamic rendering — `app/(dashboard)/dashboard/layout.tsx` already exports
 * `dynamic = "force-dynamic"` for exactly this.
 */
export function useTabState({ tabs, defaultTab, paramName = "tab" }: UseTabStateOptions) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const fromUrl = searchParams?.get(paramName);
  const activeTab =
    fromUrl && tabs.some((t) => t.key === fromUrl)
      ? fromUrl
      : defaultTab ?? tabs[0]?.key ?? "";

  const setActiveTab = useCallback(
    (tab: string) => {
      // From the browser, not useSearchParams: Next updates that hook a moment later.
      const next = new URLSearchParams(window.location.search);
      next.set(paramName, tab);
      // Not router.replace, which rendered the whole page on the server again
      // before the tab switched. Next keeps useSearchParams in step with this.
      window.history.replaceState(null, "", `${pathname}?${next.toString()}`);
    },
    [paramName, pathname],
  );

  return [activeTab, setActiveTab] as const;
}
