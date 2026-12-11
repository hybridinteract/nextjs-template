import { TONE_FILL, type StatusTone } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

interface MeterProps {
  /** 0 to 100. Above 100 draws full (an overbooked week), below 0 draws empty. */
  value: number;
  /** What the bar measures, read out by screen readers: "Target reached", "Stock left". */
  label: string;
  tone?: StatusTone;
  className?: string;
}

/**
 * A thin progress bar: a target reached, day 5 of 10, tasks done.
 *
 * The number it stands for is always written beside it by the caller. The bar
 * helps the eye compare rows. It is never the only place the value appears.
 */
export function Meter({ value, label, tone = "brand", className }: MeterProps) {
  // A NaN here means a caller divided by zero. Drawing an empty bar would hide it.
  if (!Number.isFinite(value)) throw new Error(`<Meter label="${label}"> got ${value}`);
  const percent = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-320 ease-standard", TONE_FILL[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
