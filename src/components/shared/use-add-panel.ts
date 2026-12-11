"use client";

import { useState } from "react";

interface AddPanelState {
  open: boolean;
  /** One more on every open, so each open is a fresh form. */
  session: number;
}

/**
 * Opens a Settings list's add form on top of another form, from a field's
 * "+ Add" (see `Field`'s `onAdd`). The panel's `onCreated` then picks the new
 * row on the form underneath.
 */
export function useAddPanel() {
  const [state, setState] = useState<AddPanelState>({ open: false, session: 0 });
  const open = () => setState((current) => ({ open: true, session: current.session + 1 }));
  const close = () => setState((current) => ({ ...current, open: false }));
  return { state, open, close };
}
