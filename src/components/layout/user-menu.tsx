"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuthStore, useLogout } from "@/lib/auth";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FOLD_FADE } from "./fold";
import { ThemeToggleButton } from "./theme-command";

/**
 * The card at the foot of the sidebar: who is signed in, with a one-tap
 * light/dark button beside them. Tapping the person opens a menu with sign out.
 * Sign out asks first, so a stray tap doesn't throw away a half-filled form.
 * A project with a profile page adds it to the menu, above sign out.
 */
export function UserMenu() {
  const user = useAuthStore((s) => s.user);
  const { mutate: logout } = useLogout();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!user) return null;
  const name = user.fullName || user.email;

  return (
    // The avatar's centre sits 35px from the rail's edge, the middle of the
    // folded rail, so folding only fades the card away around it.
    <div className="flex w-full items-center gap-1 rounded-2xl bg-card p-1.75 shadow-card transition-[background-color,box-shadow] duration-160 ease-standard sidebar-folded:bg-transparent sidebar-folded:shadow-none">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-label font-semibold text-primary">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <span className={cn("grid min-w-0 flex-1 overflow-hidden leading-tight whitespace-nowrap", FOLD_FADE)}>
              <span className="truncate text-small font-semibold text-foreground">{name}</span>
              <span className="truncate text-label font-normal text-muted-foreground">{user.email}</span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-56">
          <DropdownMenuItem variant="destructive" onClick={() => setConfirmOpen(true)}>
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ThemeToggleButton className={FOLD_FADE} />
      {/* Outside the menu: the menu unmounts when an item is picked, and
          would take a dialog inside it along. */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>
              Anything you haven&apos;t saved on this page will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay signed in</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => logout(undefined)}>
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
