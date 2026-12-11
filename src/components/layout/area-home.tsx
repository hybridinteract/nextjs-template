"use client";

import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { visibleGroups, type MenuArea } from "./section-frame";

/**
 * An area's own address: a card for each group, with a line about it and its
 * pages. Only what you may open shows. The title above it comes from the
 * area's `home` (SectionFrame).
 */
export function AreaHome({ area }: { area: MenuArea }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Skeleton className="h-96 rounded-2xl" />;

  const groups = visibleGroups(area.groups, user);
  if (groups.length === 0) {
    return (
      <EmptyState
        icon={ShieldOff}
        title="Nothing here you can open"
        description={`Ask your admin for access to ${area.name}.`}
      />
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
      {groups.map((group) => (
        <SectionCard key={group.name} title={group.name} description={group.about}>
          <ul className="-mx-2 grid gap-0.5">
            {group.sections.map((section) => {
              const Icon = section.icon;
              return (
                <li key={section.href}>
                  <Button asChild variant="ghost" className="w-full justify-start gap-3 px-2">
                    <Link href={section.href}>
                      <Icon className="text-muted-foreground" />
                      {section.label}
                    </Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      ))}
    </div>
  );
}
