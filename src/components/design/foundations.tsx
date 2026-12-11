"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IdText } from "@/components/shared/id-text";
import { Meter } from "@/components/shared/meter";
import { Caption, Showcase } from "./showcase";

// Class names are written out in full so Tailwind finds them in the source.
const SWATCHES = [
  { name: "background", cls: "bg-background", use: "The page, under the glow" },
  { name: "card", cls: "bg-card", use: "Cards and panels. A ring of shadow, no border" },
  { name: "muted", cls: "bg-muted", use: "Fields, tabs, tracks. A see-through tint" },
  { name: "border", cls: "bg-border", use: "Every hairline" },
  { name: "primary", cls: "bg-primary", use: "Main buttons, the active item, links" },
  { name: "bg-primary-lit", cls: "bg-primary bg-primary-lit", use: "The primary button's fill, lit from above" },
  { name: "brand-accent", cls: "bg-brand-accent", use: "The second colour: a date above a greeting, money, a modal's kicker. Text only" },
  { name: "bg-brand", cls: "bg-brand", use: "The brand surface: the sign-in panel, a dashboard's lead tile. Text on it is on-brand" },
  { name: "success", cls: "bg-success", use: "Done, paid, available" },
  { name: "warning", cls: "bg-warning", use: "Waiting for someone. Safe for text" },
  { name: "waiting", cls: "bg-waiting", use: "The fill for waiting work: menu counts, meters" },
  { name: "info", cls: "bg-info", use: "In progress, for your information" },
  { name: "upcoming", cls: "bg-upcoming", use: "Booked or scheduled for later" },
  { name: "destructive", cls: "bg-destructive", use: "Real problems only. Not \"cancelled\"" },
  { name: "identity-1…4", cls: "bg-identity-3", use: "Which one: a branch, a team. Never a status" },
];

export function ColourSection() {
  return (
    <Showcase id="colour" title="Colour" note="Only tokens, never the Tailwind palette or a hex. A porcelain page, one indigo and a little teal. One strong colour on a screen at a time. Every text colour passes 4.5:1 in both themes. A project rebrands by changing the values, never the names: docs/REBRAND.md.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {SWATCHES.map((s) => (
          <div key={s.name} className="overflow-hidden rounded-xl border bg-card">
            <div className={cn("h-14 border-b", s.cls)} />
            <div className="px-3 py-2">
              <p className="font-mono text-small font-medium text-foreground">{s.name}</p>
              <p className="text-label font-normal text-muted-foreground">{s.use}</p>
            </div>
          </div>
        ))}
      </div>
    </Showcase>
  );
}

const TYPE_ROLES = [
  { cls: "font-display text-greeting", name: "font-display text-greeting", use: "The one headline a screen leads with. Grows with the screen, 34 to 54px", sample: "Good evening, Meera." },
  { cls: "font-display text-hero tabular-nums", name: "font-display text-hero", use: "The one number a dashboard leads with, or the sign-in's brand line, 60 to 80px", sample: "128" },
  { cls: "font-display text-display", name: "font-display text-display", use: "A headline inside a card or a panel", sample: "Welcome back." },
  { cls: "font-display text-title", name: "font-display text-title", use: "The page title", sample: "Orders" },
  { cls: "font-display text-kpi tabular-nums", name: "font-display text-kpi", use: "The number on a KPI tile", sample: "₹95,453" },
  { cls: "font-display text-section", name: "font-display text-section", use: "Card and section headings", sample: "Orders due this week" },
  { cls: "text-sm", name: "text-sm", use: "Body text, table cells", sample: "Two cartons · delivered 24 Sep 2026" },
  { cls: "text-small text-muted-foreground", name: "text-small", use: "Sub-lines under a name or a number", sample: "Kochi · due 26 Sep 2026" },
  { cls: "text-label text-muted-foreground", name: "text-label", use: "Field labels, KPI labels, menu groups. Sentence case", sample: "Expected this month" },
  { cls: "text-micro text-muted-foreground", name: "text-micro", use: "Counts in a pill. Nothing longer", sample: "9" },
];

export function TypeSection() {
  return (
    <Showcase id="type" title="Type" note="Bricolage Grotesque for headings and big numbers. Geist for everything you read or type, with even-width digits so money lines up. The heading face never goes in a table, a form or a label. Sizes are named by job. No capital-letter labels anywhere.">
      <div className="divide-y rounded-xl border bg-card">
        {TYPE_ROLES.map((t) => (
          <div key={t.name} className="grid gap-1 px-4 py-3 md:grid-cols-3 md:items-baseline md:gap-4">
            <p className={cn("truncate text-foreground md:col-span-2", t.cls)}>{t.sample}</p>
            <div>
              <p className="font-mono text-label text-foreground">{t.name}</p>
              <p className="text-label font-normal text-muted-foreground">{t.use}</p>
            </div>
          </div>
        ))}
        <div className="grid gap-1 px-4 py-3 md:grid-cols-3 md:items-baseline md:gap-4">
          <p className="text-sm text-foreground md:col-span-2">
            Order <IdText>ORD-1042</IdText> for customer <IdText>C-00318</IdText>, invoice <IdText>INV-00128</IdText>
          </p>
          <div>
            <p className="font-mono text-label text-foreground">{"<IdText>"}</p>
            <p className="text-label font-normal text-muted-foreground">Order, invoice, customer ID. Geist Mono</p>
          </div>
        </div>
      </div>
    </Showcase>
  );
}

export function ShapeSection() {
  return (
    <Showcase id="shape" title="Shape and size" note="Corners grow with the thing they hold. Controls are 40px so a thumb can hit them on a tablet.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <Caption>Corners</Caption>
          <div className="flex flex-wrap items-end gap-3">
            {[["rounded-md", "12px · buttons, fields"], ["rounded-lg", "14px"], ["rounded-2xl", "20px · cards, menus"], ["rounded-3xl", "28px · modal, sidebar"], ["rounded-full", "pills, counts"]].map(([cls, label]) => (
              <div key={cls} className="flex flex-col items-center gap-1.5">
                <div className={cn("size-16 border-2 border-primary/40 bg-primary/10", cls)} />
                <p className="font-mono text-micro text-muted-foreground">{cls}</p>
                <p className="text-micro text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <Caption>Shadows: card at rest, lift on hover, pop for what floats, quiet for outline controls, button for the primary and the picked menu item, pill for the picked tab</Caption>
          <div className="grid grid-cols-3 gap-3">
            {["shadow-card", "shadow-lift", "shadow-pop", "shadow-quiet", "shadow-button", "shadow-pill"].map((cls) => (
              <div key={cls} className={cn("flex h-16 items-center justify-center rounded-2xl bg-card font-mono text-label text-muted-foreground", cls)}>
                {cls}
              </div>
            ))}
            <div className="glass flex h-16 items-center justify-center rounded-2xl border font-mono text-label text-muted-foreground">glass</div>
          </div>
        </div>
      </div>
    </Showcase>
  );
}

const DURATIONS = [
  ["duration-100", "Press and hover"],
  ["duration-160", "Menus, tooltips, a pill changing colour"],
  ["duration-220", "A page or a card arriving"],
  ["duration-320", "Large panels: the modal, the bottom sheet"],
];

export function MotionSection() {
  const [run, setRun] = useState(0);
  const filled = run % 2 === 0 ? 56 : 81;

  return (
    <Showcase id="motion" title="Motion" note="Short and quiet. It says “this changed” and gets out of the way. No counting-up numbers. The system's reduce-motion setting turns it all off.">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <Caption>Four durations, two easings: ease-standard for nearly everything, ease-spring for a press or a landing</Caption>
          <ul className="divide-y rounded-xl border bg-card">
            {DURATIONS.map(([cls, use]) => (
              <li key={cls} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="font-mono text-small text-foreground">{cls}</span>
                <span className="text-small text-muted-foreground">{use}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Caption>stagger: children fade in 30ms apart. animate-pop: a count that changed</Caption>
            <Button variant="outline" size="xs" onClick={() => setRun((r) => r + 1)}>
              <RotateCw />
              Play again
            </Button>
          </div>
          <div key={run} className="stagger grid grid-cols-4 gap-2">
            {["128", "42", "9", "3"].map((n, i) => (
              <div key={i} className="rounded-lg border bg-card px-3 py-2 text-kpi tabular-nums shadow-card">{n}</div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Meter value={filled} label="Target reached" className="flex-1" />
            <span key={filled} className="flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-waiting px-1.5 text-micro font-semibold text-waiting-foreground tabular-nums">
              {filled === 56 ? 9 : 4}
            </span>
          </div>
        </div>
      </div>
    </Showcase>
  );
}
