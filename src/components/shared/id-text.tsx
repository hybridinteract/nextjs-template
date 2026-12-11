import { cn } from "@/lib/utils";

interface IdTextProps {
  /** An order number, invoice number or customer ID. */
  children: string;
  className?: string;
}

/**
 * An identifier, in the mono font.
 *
 * IDs get read out over the phone. In a mono font 0 and O, 1 and l look
 * different, and a column of IDs lines up. `translate="no"` stops a browser's
 * translate feature from "translating" one.
 */
export function IdText({ children, className }: IdTextProps) {
  return (
    <span translate="no" className={cn("font-mono text-id font-medium tracking-tight whitespace-nowrap", className)}>
      {children}
    </span>
  );
}
