"use client";

import { RotateCw, WifiOff } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

/**
 * In the page's place when your account can't be read and it isn't a sign-in
 * problem: the server is restarting or out of reach. Without it the dashboard
 * stayed an empty shell for good, with no name and no menu. From Herbally IP.
 */
export function ServerUnreachable({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <div role="alert" className="rounded-xl border bg-card shadow-card">
      <EmptyState
        icon={WifiOff}
        title="Can't reach the server"
        description="Nothing you saved is lost. This usually clears in a minute, after an update or a restart."
        action={
          <Button size="sm" variant="outline" onClick={onRetry} disabled={retrying}>
            <RotateCw className="size-4" />
            Try again
          </Button>
        }
      />
    </div>
  );
}
