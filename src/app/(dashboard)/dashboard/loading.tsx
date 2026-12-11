import { cn } from "@/lib/utils";
import { PAGE_FRAME } from "@/components/layout/page-layout";
import { Skeleton } from "@/components/ui/skeleton";

// The same frame as PageLayout, so a page doesn't jump when it arrives.
export default function DashboardLoading() {
  return (
    <div className={cn(PAGE_FRAME, "space-y-6")}>
      <Skeleton className="h-9 w-56" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
