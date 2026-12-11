"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface SparklineProps {
  /** At least two points, oldest first. */
  values: number[];
  /** What the line shows, read out by screen readers: "Rooms filled, next 14 nights". */
  label: string;
  /** A soft fill under the line that fades to nothing. */
  area?: boolean;
  /**
   * Start the scale at zero. Without it the line uses its own lowest point as
   * the floor, so a drop from 13 to 12 fills the whole height.
   */
  fromZero?: boolean;
  /** Set the height (`h-10`) and the colour (`text-success`). The line is currentColor. */
  className?: string;
}

// Drawn in a 100 × 40 box that stretches to fit. The line keeps a 2px stroke
// however far it stretches.
const W = 100;
const H = 40;
const PAD = 2;

function points(values: number[], fromZero: boolean): [number, number][] {
  const min = fromZero ? 0 : Math.min(...values);
  const range = Math.max(...values) - min || 1;
  return values.map((v, i) => [(i / (values.length - 1)) * W, H - PAD - ((v - min) / range) * (H - PAD * 2)]);
}

// Each step is a curve whose ends run flat, so the line never overshoots a
// point the way a looser spline would.
function curve(pts: [number, number][]): string {
  const [first, ...rest] = pts;
  let d = `M${first[0]},${first[1]}`;
  let prev = first;
  for (const p of rest) {
    const mid = (p[0] - prev[0]) / 2;
    d += ` C${prev[0] + mid},${prev[1]} ${p[0] - mid},${p[1]} ${p[0]},${p[1]}`;
    prev = p;
  }
  return d;
}

/**
 * A small trend line with no axes: the next two weeks of rooms, a week of
 * billing. The exact figure is always written beside it. The line only shows
 * the shape.
 */
export function Sparkline({ values, label, area = false, fromZero = false, className }: SparklineProps) {
  const fadeId = useId();
  if (values.length < 2) throw new Error(`<Sparkline label="${label}"> needs two or more values, got ${values.length}`);
  const line = curve(points(values, fromZero));

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("block h-10 w-full overflow-visible", className)}
    >
      {area && (
        <>
          <defs>
            <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.34" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${fadeId})`} />
        </>
      )}
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
