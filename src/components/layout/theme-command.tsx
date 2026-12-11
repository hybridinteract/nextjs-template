"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CommandItem } from "@/components/ui/command";

/**
 * The two light/dark switches: one in ⌘K, and a one-tap button on the user
 * card at the foot of the sidebar. Both live in this file so
 * `node ncube.js remove dark-mode` can delete them together.
 */
export function ThemeCommand({ run }: { run: (action: () => void) => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <CommandItem
      value="theme dark light mode appearance"
      onSelect={() => run(() => setTheme(isDark ? "light" : "dark"))}
    >
      <Icon className="size-4 text-muted-foreground" />
      Switch to {isDark ? "light" : "dark"} mode
    </CommandItem>
  );
}

export function ThemeToggleButton({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={toggleTheme}
      aria-label="Light or dark mode"
      title="Light or dark mode"
      className={cn("shrink-0 rounded-full text-muted-foreground hover:text-foreground", className)}
    >
      {/* Which icon shows is decided by the `dark` class, not by JavaScript, so
          the server and the first paint always agree: a moon offers dark, a sun
          offers light. */}
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </Button>
  );
}
