"use client";

import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * A small ⓘ beside a heading or a field label: a short explanation on hover or
 * focus, for a word staff may not know. It brings its own provider: a Radix
 * tooltip throws without one, and the dashboard has none at the top.
 */
export function HelpTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon-sm" variant="ghost" aria-label={label}>
            <CircleHelp />
          </Button>
        </TooltipTrigger>
        <TooltipContent className="max-w-sm">{children}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
