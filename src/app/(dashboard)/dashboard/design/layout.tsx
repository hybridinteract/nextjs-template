"use client";

import type { ReactNode } from "react";
import { SectionFrame } from "@/components/layout/section-frame";
import { DESIGN_AREA } from "../../areas";

/**
 * The design pages share one frame: the side menu stays on screen as you move
 * between them, and only the page beside it changes. A client file because the
 * area holds its icons, which can't pass from the server.
 */
export default function DesignLayout({ children }: { children: ReactNode }) {
  return <SectionFrame area={DESIGN_AREA}>{children}</SectionFrame>;
}
