"use client";

import { MotionConfig } from "motion/react";

/**
 * Makes every Motion animation follow the operating system's "reduce motion"
 * setting. CSS animations follow it through globals.css. Without this, the modal
 * and the bulk bar would still slide for someone who asked them not to.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
