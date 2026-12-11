"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { cn } from "@/lib/utils"

// A toast is glass with its meaning in a soft circle beside the text, the way
// a status pill keeps its colour in the dot. Good news (saved, approved, info)
// is a mild green glass, so it stands out against the ivory page. Errors and
// warnings stay plain glass: a problem must never look like a success. Don't
// pass `richColors`: it paints toasts in sonner's own greens and reds, which
// are not our tokens and don't follow dark mode.
function ToastIcon({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={cn("flex size-7 items-center justify-center rounded-full", className)}>
      {children}
    </span>
  )
}

// The primary green mixed into the menu glass, with a green rim, on every toast
// but an error or a warning. Keyed on sonner's data-type rather than its
// per-type classNames, because sonner adds `classNames.default` to every toast,
// errors included. Its own selectors outrank a plain class, hence the `!`.
const GOOD_NEWS =
  "not-data-[type=error]:not-data-[type=warning]:bg-[color-mix(in_oklab,var(--primary)_13%,var(--popover))]! not-data-[type=error]:not-data-[type=warning]:border-[color-mix(in_oklab,var(--primary)_28%,transparent)]!"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      // The name keeps the toasts above the old page's picture as pages change (globals.css).
      className="toaster group [view-transition-name:toasts]"
      icons={{
        success: <ToastIcon className="bg-success/12 text-success"><CircleCheckIcon className="size-4" /></ToastIcon>,
        info: <ToastIcon className="bg-info/12 text-info"><InfoIcon className="size-4" /></ToastIcon>,
        warning: <ToastIcon className="bg-warning/12 text-warning"><TriangleAlertIcon className="size-4" /></ToastIcon>,
        error: <ToastIcon className="bg-destructive/12 text-destructive"><OctagonXIcon className="size-4" /></ToastIcon>,
        loading: <ToastIcon className="bg-muted text-muted-foreground"><Loader2Icon className="size-4 animate-spin" /></ToastIcon>,
      }}
      toastOptions={{
        classNames: {
          // Sonner's own selectors outrank a plain class, hence the `!`.
          // Thick glass, like the menus: the page stays faintly visible through it.
          toast: cn("items-start! gap-3! rounded-2xl! p-4! shadow-pop! backdrop-blur-[28px]! backdrop-saturate-170!", GOOD_NEWS),
          title: "text-sm! font-semibold!",
          description: "text-small! text-muted-foreground!",
          icon: "m-0! size-7!",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--glass-edge)",
          "--border-radius": "var(--radius-xl)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
