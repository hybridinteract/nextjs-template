import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge only knows Tailwind's own size names. Told nothing, it reads
// `text-small` as a colour and deletes the real colour beside it: in Herbally
// IP a primary button with `text-small` lost its white text. Every text size,
// shadow and animation in globals.css must be listed here, or `cn()` quietly
// drops classes. utils.test.ts reads globals.css and fails if one is missing.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["micro", "label", "small", "section", "title", "kpi", "display", "greeting", "hero", "id"] }],
      shadow: [{ shadow: ["card", "lift", "pop", "quiet", "button", "pill"] }],
      // The animations in globals.css, and tw-animate's in and out. Told
      // nothing, it keeps both when a part swaps the sheet's slide for its
      // own, and the one later in the stylesheet wins, not the one asked for.
      animate: [{ animate: ["in", "out", "rise", "page-in", "page-out", "pop", "fade"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// formatCurrency() and formatNumber() used to live here. They are gone on purpose:
// both took a `locale` argument and did float math on money. Use
// `formatMoney` / `formatQuantity` from `@/lib/numeric`, which pin one locale and
// keep money as a decimal string. See that module's comments for why.

export function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}…`;
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("");
}

export function isNonEmpty<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
