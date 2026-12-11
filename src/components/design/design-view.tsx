"use client";

import { Button } from "@/components/ui/button";
import { AreaHome } from "@/components/layout/area-home";
import { DESIGN_AREA } from "@/app/(dashboard)/areas";
import { CardsSection, DataSection, DialogsSection, EmptySection } from "./content";
import { ButtonsSection, FeedbackSection, FieldsSection, StatusSection } from "./controls";
import { ColourSection, MotionSection, ShapeSection, TypeSection } from "./foundations";

/**
 * The design system's pages, one per group of parts. Building a screen? Find
 * the part here and copy how it is used. Adding a part? Add it here in the same
 * change, and add a page to DESIGN_AREA (`app/(dashboard)/areas.ts`) if it
 * needs one. The rules behind each section are in docs/rules/10-styling.md.
 *
 * It only uses parts `ncube remove` cannot take out, so it keeps compiling
 * whatever a project removes. The one exception is the Tables page
 * (`tables.tsx`), a working DataView, which `ncube remove data-view` deletes.
 *
 * A client file: the home page hands the area, icons and all, to AreaHome.
 */

export function DesignHome() {
  return <AreaHome area={DESIGN_AREA} />;
}

export function DesignFoundations() {
  return (
    <DesignPage contents={[["colour", "Colour"], ["type", "Type"], ["shape", "Shape and size"], ["motion", "Motion"]]}>
      <ColourSection />
      <TypeSection />
      <ShapeSection />
      <MotionSection />
    </DesignPage>
  );
}

export function DesignControls() {
  return (
    <DesignPage contents={[["buttons", "Buttons"], ["fields", "Fields"], ["status", "Status"], ["feedback", "Feedback"]]}>
      <ButtonsSection />
      <FieldsSection />
      <StatusSection />
      <FeedbackSection />
    </DesignPage>
  );
}

export function DesignContent() {
  return (
    <DesignPage contents={[["cards", "Cards"], ["data", "Data"], ["empty", "Empty states"], ["dialogs", "Dialogs"]]}>
      <CardsSection />
      <DataSection />
      <EmptySection />
      <DialogsSection />
    </DesignPage>
  );
}

/** A row of jump links to the page's sections, then the sections. */
function DesignPage({ contents, children }: { contents: [id: string, label: string][]; children: React.ReactNode }) {
  return (
    <div className="space-y-10">
      <nav aria-label="On this page" className="flex flex-wrap gap-1.5">
        {contents.map(([id, label]) => (
          <Button key={id} variant="outline" size="xs" className="rounded-full" asChild>
            <a href={`#${id}`}>{label}</a>
          </Button>
        ))}
      </nav>
      {children}
    </div>
  );
}
