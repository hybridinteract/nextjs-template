"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LayoutGroup, motion } from "motion/react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { DURATION, EASE_STANDARD } from "@/lib/motion"
import { cn } from "@/lib/utils"

// The picked tab, for the triggers. Radix keeps it to itself, and a trigger
// needs it to know whether to draw the sliding pill.
const PickedTabContext = React.createContext<string | undefined>(undefined)

function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  // Held here too, so a row given only a `defaultValue` (the design page)
  // still knows which tab is picked.
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const picked = value ?? ownValue
  // One group per row, so two rows on a screen never pass one pill between them.
  const rowId = React.useId()

  function pick(next: string) {
    setOwnValue(next)
    onValueChange?.(next)
  }

  return (
    <PickedTabContext.Provider value={picked}>
      <LayoutGroup id={rowId}>
        <TabsPrimitive.Root
          data-slot="tabs"
          data-orientation={orientation}
          orientation={orientation}
          value={picked}
          onValueChange={pick}
          className={cn(
            "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
            className
          )}
          {...props}
        />
      </LayoutGroup>
    </PickedTabContext.Provider>
  )
}

const tabsListVariants = cva(
  "group/tabs-list isolate inline-flex w-fit items-center justify-center rounded-full p-1 text-muted-foreground group-data-[orientation=horizontal]/tabs:h-10 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  value,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const picked = React.useContext(PickedTabContext) === value
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-full border border-transparent px-3.5 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-[color,background-color,box-shadow] duration-160 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 group-data-[variant=line]/tabs-list:data-[state=active]:shadow-none dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent",
        "data-[state=active]:text-foreground dark:data-[state=active]:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
        className
      )}
      {...props}
    >
      {picked && <TabsPill />}
      {children}
    </TabsPrimitive.Trigger>
  )
}

/**
 * The white pill under the picked tab. It slides to the tab you click instead
 * of jumping, the way the phone's tab bar does. `-z-10` puts it under the
 * labels, inside the list's `isolate`. `-inset-px` covers the trigger's
 * transparent border, which the old background filled too.
 */
function TabsPill() {
  return (
    <motion.span
      data-slot="tabs-pill"
      layoutId="tabs-pill"
      aria-hidden
      className="absolute -inset-px -z-10 rounded-full bg-card shadow-pill group-data-[variant=line]/tabs-list:hidden"
      transition={{ duration: DURATION.base, ease: EASE_STANDARD }}
    />
  )
}

/**
 * What sits under a row of tabs. Keyed by the tab, so each tab starts fresh
 * with its own list state. It rises in each time the tab changes. A tab
 * switches without a page change, so the old tab doesn't fade out the way an
 * old page does. Not on the first paint: that came with the page's own rise,
 * and two rises stacked read as one slow one.
 */
function TabsBody({ tab, children }: { tab: string; children: React.ReactNode }) {
  const [firstTab] = React.useState(tab)
  const [changed, setChanged] = React.useState(false)
  if (!changed && tab !== firstTab) setChanged(true)
  return (
    <div key={tab} data-slot="tabs-body" className={changed ? "animate-rise" : undefined}>
      {children}
    </div>
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsBody, TabsContent, tabsListVariants }
