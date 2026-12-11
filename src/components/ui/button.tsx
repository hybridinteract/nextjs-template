import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// 40px by default so a doctor can hit it with a thumb on a tablet. Pressing
// shrinks it to 96% at once, and letting go springs it back, which is the only
// motion a button has. Colours change fast, the spring takes its time.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[scale,color,background-color,border-color,box-shadow,filter] duration-[320ms,100ms,100ms,100ms,100ms,100ms] ease-spring outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-96 active:duration-100 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Lit from above, with a rim and a glow of its own colour: the one thing to press.
        default: "bg-primary bg-primary-lit text-primary-foreground shadow-button hover:brightness-106",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/30",
        // White with a hairline ring, a shade darker on hover in either theme.
        outline:
          "bg-card shadow-quiet hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_4%)] hover:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-foreground/8",
        ghost:
          "hover:bg-muted hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 has-[>svg]:px-3.5",
        xs: "h-7 gap-1 rounded-sm px-2.5 text-xs has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 px-3 text-small has-[>svg]:px-2.5",
        lg: "h-11 px-6 text-base has-[>svg]:px-5",
        icon: "size-10",
        "icon-xs": "size-7 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      // A plain button by default. HTML makes a bare button a submit, so
      // Cancel or "Add line" inside a modal form would save it.
      type={asChild ? type : (type ?? "button")}
      {...props}
    />
  )
}

export { Button, buttonVariants }
