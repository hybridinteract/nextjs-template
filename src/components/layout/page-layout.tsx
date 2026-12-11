import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";
import { PhoneTitle } from "./dashboard-shell";

/**
 * A page's frame: full width with padding, so folding the sidebar hands its
 * room to the page instead of leaving empty gutters. It stops at 1920px only
 * so a very wide monitor doesn't stretch a card across the whole desk.
 * `loading.tsx` uses it too, so a page doesn't jump when it arrives.
 */
export const PAGE_FRAME = "mx-auto w-full max-w-[120rem] min-w-0 p-4 sm:p-6 lg:p-8";

interface PageLayoutProps {
  /**
   * The page's title, in the header row. Leave it out only on a page that
   * opens with its own heading instead, like the dashboard's greeting.
   */
  title?: string;
  description?: string;
  /** The line above the title: a date, or what the page belongs to. */
  eyebrow?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * The frame every page sits in: a header row and the content below it.
 *
 * A server component. Its whole job is to keep page chrome identical across the
 * app, so `page.tsx` stays declarative (metadata, this, and a client view) and
 * never grows hooks. The page-enter animation is not here. It lives in
 * `app/(dashboard)/dashboard/template.tsx`, which runs on every navigation.
 */
export function PageLayout({
  title,
  description,
  eyebrow,
  headerActions,
  children,
  className,
}: PageLayoutProps) {
  return (
    <div className={cn(PAGE_FRAME, "flex flex-col", className)}>
      {title && <PhoneTitle title={title} />}
      {title && (
        <PageHeader title={title} description={description} eyebrow={eyebrow}>
          {headerActions}
        </PageHeader>
      )}
      <div className="w-full min-w-0 flex-1">{children}</div>
    </div>
  );
}
