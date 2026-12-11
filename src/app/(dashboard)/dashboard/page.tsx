import { LayoutDashboard } from "lucide-react";
import { PageLayout } from "@/components/layout/page-layout";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Dashboard" };

/**
 * The dashboard opens with its own greeting instead of a page title, so it
 * leaves PageLayout's `title` out. The phone's top bar then says the menu
 * item's name. Replace the empty card with the project's own figures: a lead
 * tile on `bg-brand`, StatsCards, SectionCards (see /dashboard/design).
 */
export default function DashboardPage() {
  return (
    <PageLayout>
      <div className="mb-6 sm:mb-8">
        <h1 className="font-display text-greeting text-foreground">Welcome.</h1>
        <p className="mt-2 text-base text-muted-foreground">Your dashboard. Nothing is on it yet.</p>
      </div>
      <Card className="py-0">
        <EmptyState
          icon={LayoutDashboard}
          title="Your dashboard content goes here"
          description="Run `node ncube.js startdomain <Name>` to build your first module."
        />
      </Card>
    </PageLayout>
  );
}
