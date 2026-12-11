"use client";

import {
	useEffect,
	useRef,
	useCallback,
	useSyncExternalStore,
	useState,
	createContext,
	useContext,
	useId,
} from "react";
import { createPortal } from "react-dom";
import { LayoutGroup, motion } from "motion/react";
import { X, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_SPRING, EASE_STANDARD } from "@/lib/motion";
import { Button } from "@/components/ui/button";

/**
 * Wraps the body and footer in a form, so the browser's own Enter-to-submit
 * works. On Enter the browser clicks the form's submit button, which runs that
 * button's onClick; the submit that follows is cancelled, so nothing reloads.
 * `contents` keeps the panel's flex layout as if the form were not there.
 */
function FormShell({ asForm, children }: { asForm: boolean; children: React.ReactNode }) {
	if (!asForm) return <>{children}</>;
	return (
		<form className="contents" noValidate onSubmit={(event) => event.preventDefault()}>
			{children}
		</form>
	);
}

/* ── Mode context ─────────────────────────────────────────────── */

export type ModalMode = "view" | "edit";

const ModalModeCtx = createContext<ModalMode>("edit");

/** Read the current modal mode from any child component */
export function useModalMode() {
	return useContext(ModalModeCtx);
}

/**
 * size variants:
 *   "small"   — compact side panel (md:max-w-md)          [default]
 *   "medium"  — wider side panel (md:max-w-2xl)
 *   "large"   — wide side panel  (md:max-w-4xl)
 *   "content" — fills the main content area, stops short of the sidebar/navbar
 *   "full"    — fills the whole viewport, sidebar included
 *   "panel"   — truly full viewport width
 */
type ModalSize = "small" | "medium" | "large" | "xlarge" | "content" | "full" | "panel";

const PANEL_SIZE_CLASS: Record<Exclude<ModalSize, "full" | "content">, string> = {
	small: "md:max-w-md md:m-4",
	medium: "md:max-w-2xl md:m-4",
	large: "md:max-w-4xl md:m-4",
	xlarge: "md:max-w-6xl md:m-4",
	panel: "md:max-w-[calc(100%-1rem)] md:m-2",
};

// A centred dialog's widths. The full-width sizes make no sense in the middle
// of the screen, so they are refused below.
const CENTER_SIZE_CLASS: Record<"small" | "medium" | "large" | "xlarge", string> = {
	small: "max-w-md",
	medium: "max-w-2xl",
	large: "max-w-4xl",
	xlarge: "max-w-6xl",
};

// The X outside the panel: a round card of its own, 44px, 12px clear of the
// panel. Apart from the panel it reads as "leave", not as one of the panel's
// own buttons. The rim keeps it in sight in dark mode, where the card and the
// veil are close. It stays inside the panel's element, so it moves with the
// panel, and Tab still reaches it.
const DETACHED_CLOSE =
	"absolute flex size-11 items-center justify-center rounded-full bg-card text-foreground shadow-pop ring-1 ring-foreground/10 outline-none transition-[scale,color] duration-100 ease-standard hover:text-primary active:scale-96 focus-visible:ring-[3px] focus-visible:ring-ring/40";

type ClosePlace = "above" | "left" | "header";

const CLOSE_PLACE_CLASS: Record<Exclude<ClosePlace, "header">, string> = {
	// A phone's sheet and a centred dialog: above the top edge, in the middle.
	above: "-top-14 left-1/2 -translate-x-1/2",
	// A side panel, whose top is near the screen's: outside its left edge,
	// level with the title.
	left: "top-4 -left-14",
};

/**
 * Where the X goes. Each place outside the panel needs a strip of veil kept
 * free for it: above a sheet (its height cap), above a centred dialog (its
 * container's top padding), left of a side panel (its left margin). A side
 * panel that fills the width has no strip on its left, so its X stays in the
 * header.
 */
function closePlace(isDesktop: boolean, centered: boolean, fillsWidth: boolean): ClosePlace {
	if (!isDesktop || centered) return "above";
	if (fillsWidth) return "header";
	return "left";
}

/**
 * Where focus sits while a confirm question (alertdialog), a Select (listbox),
 * a dropdown menu (menu) or a popover such as SearchableSelect is open.
 */
const FLOATING_LAYERS = '[role="alertdialog"], [role="listbox"], [role="menu"], [data-radix-popper-content-wrapper]';

/** How long the open/close slide takes. Drives both the animation and the unmount. */
const TRANSITION_MS = DURATION.slow * 1000;

const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Only the top modal keeps the focus: a form opened from a form sits above it in the DOM. */
function isTopModal(panel: HTMLElement): boolean {
	const modals = document.querySelectorAll("[data-modal-panel]");
	return modals[modals.length - 1] === panel;
}

/**
 * Tab and Shift+Tab wrap inside the panel, so the keyboard never walks the
 * page behind it. Menus and confirm questions above the panel hold their own
 * focus, so a Tab inside one is left alone.
 */
function keepTabInside(panel: HTMLElement, e: KeyboardEvent) {
	if (e.target instanceof Element && e.target.closest(FLOATING_LAYERS)) return;
	const focusables = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
	if (focusables.length === 0) return;
	const first = focusables[0];
	const last = focusables[focusables.length - 1];
	const active = document.activeElement;
	const outside = !panel.contains(active);
	if (e.shiftKey && (outside || active === first || active === panel)) {
		e.preventDefault();
		last.focus();
		return;
	}
	if (!e.shiftKey && (outside || active === last)) {
		e.preventDefault();
		first.focus();
	}
}

export interface ModalTab {
	id: string;
	label: string;
	icon?: React.ElementType;
}

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	/**
	 * Where it opens on a laptop. "side" (default): a panel at the right, for
	 * opening a record from a list to view or edit it. "center": the design
	 * dialog in the middle of the screen, for starting something new (an order,
	 * a payment). On a phone both are the same bottom sheet. Only small, medium,
	 * large and xlarge can be centred.
	 */
	placement?: "side" | "center";
	/** A short line above the title, with an icon: the module it belongs to ("Orders"). */
	kicker?: React.ReactNode;
	/** One line under the title: what this does. Hidden on a phone. */
	description?: string;
	children: React.ReactNode;
	size?: ModalSize;
	/** Current mode — "view" shows read-only, "edit" shows form inputs */
	mode?: ModalMode;
	/** Called when the user clicks the header edit/cancel-edit button */
	onModeChange?: (mode: ModalMode) => void;
	/** Rendered as a sticky bar below the scrollable body (e.g. form action buttons) */
	footer?: React.ReactNode;
	/** Extra action buttons rendered in the header row, to the left of edit/close controls */
	headerActions?: React.ReactNode;
	/** Array of tabs to display stably below the header */
	tabs?: ModalTab[];
	/** Currently active tab ID */
	activeTab?: string;
	/** Callback when a tab is clicked */
	onTabChange?: (tabId: string) => void;
	/** Optional class name to customize the scrollable body styling/padding */
	bodyClassName?: string;
	/**
	 * Desktop entry animation. "bottom" (default) rises from the bottom edge like
	 * every detail panel; "right" slides in from the right, which reads better for
	 * a wide read-only surface the user is peeking at rather than editing.
	 * Mobile ignores this and stays a bottom sheet either way — a horizontal
	 * full-width slide on a phone reads as a page transition, not a panel.
	 */
	slideFrom?: "bottom" | "right";
	/**
	 * True while the form inside holds work the user has not saved.
	 *
	 * The modal's **own** close affordances — Escape, a backdrop click and the header
	 * X — then ask before discarding instead of closing straight away, and the browser
	 * warns on tab-close / refresh. One stray Escape used to wipe a half-filled form
	 * with no warning and no way back; on the longer forms (employee, work order, a
	 * proposal with line items) that is several minutes of typing.
	 *
	 * A footer **Cancel** button is deliberately *not* covered — that is the form's own
	 * control and its owner decides what it means. Route it through the same guard only
	 * if abandoning really should be confirmed there too.
	 */
	isDirty?: boolean;
	/**
	 * Gives a stateful form a chance to restore its last saved values after the user
	 * explicitly confirms Discard. `onClose` only changes whether this shell is open;
	 * forms that remain mounted for the exit animation otherwise keep their draft.
	 */
	onDiscard?: () => void;
	/**
	 * True by default: the body and footer sit in one `<form>`, so Enter in a
	 * text box presses the footer button marked `type="submit"`, as on any web
	 * form (the browser skips it while it is disabled). That button keeps its
	 * own onClick. Pass false only when the body holds a `<form>` of its own:
	 * forms cannot nest.
	 */
	asForm?: boolean;
}

function ModalPanel({
	isOpen,
	onClose,
	title,
	placement = "side",
	kicker,
	description,
	children,
	size = "small",
	mode = "edit",
	onModeChange,
	footer,
	headerActions,
	tabs,
	activeTab,
	onTabChange,
	bodyClassName,
	slideFrom = "bottom",
	isDirty = false,
	onDiscard,
	asForm = true,
}: ModalProps) {
	// Keep the portal in the DOM until the exit animation finishes. Raised during
	// render rather than in an effect: an effect paints one empty frame first, so
	// the panel visibly pops in instead of sliding.
	const [show, setShow] = useState(isOpen);
	if (isOpen && !show) setShow(true);
	const titleId = useId();
	const tabRowId = useId();

	// The body rises in when you pick a tab, not when the panel opens: the
	// panel's own slide is the arrival then. Cleared on close, below.
	const [pickedATab, setPickedATab] = useState(false);

	// Lowered on a timer rather than Motion's `onAnimationComplete`, which
	// does not fire for this setup at all — the panel would slide out of view and
	// then sit in the DOM forever, one stale subtree per record the user opened.
	// The timer shares TRANSITION_MS with the animation below so the two cannot
	// drift apart.
	useEffect(() => {
		if (isOpen) return;
		const timer = setTimeout(() => setShow(false), TRANSITION_MS);
		return () => clearTimeout(timer);
	}, [isOpen]);

	// Shown instead of closing when `isDirty` — see the prop's docstring.
	const [confirmingDiscard, setConfirmingDiscard] = useState(false);

	// Never leave the prompt up for the *next* thing that opens in this panel. Adjusted
	// during render rather than in an effect: that is the pattern React sanctions for
	// "reset state when a prop changes", and an effect here trips
	// `react-hooks/set-state-in-effect`. Same shape as the `loaded…Id` latches in
	// `certificate-format-modal.tsx`.
	const [wasOpen, setWasOpen] = useState(isOpen);
	if (wasOpen !== isOpen) {
		setWasOpen(isOpen);
		if (!isOpen) {
			setConfirmingDiscard(false);
			setPickedATab(false);
		}
	}

	/** Every close path the modal owns goes through here. */
	const requestClose = useCallback(() => {
		if (isDirty) {
			setConfirmingDiscard(true);
			return;
		}
		onClose();
	}, [isDirty, onClose]);

	const discardAndClose = useCallback(() => {
		setConfirmingDiscard(false);
		onDiscard?.();
		onClose();
	}, [onClose, onDiscard]);

	const panelRef = useRef<HTMLDivElement>(null);

	const handleKeyDown = useCallback(
		(e: KeyboardEvent) => {
			const panel = panelRef.current;
			if (e.key === "Tab" && isOpen && panel && isTopModal(panel)) {
				keepTabInside(panel, e);
				return;
			}
			if (e.key !== "Escape" || !isOpen) return;
			// Every open panel listens on the document. Only the top one answers, or
			// one Escape in a panel opened from a panel closed both.
			if (panel && !isTopModal(panel)) return;
			// While the prompt is up, Escape means "no, keep editing" — the safe answer.
			// Letting it fall through would make one key both raise the guard and defeat it.
			// First, because the prompt is an alertdialog too.
			if (confirmingDiscard) {
				setConfirmingDiscard(false);
				return;
			}
			// A confirm question, dropdown or menu open above the panel holds the
			// focus and closes itself on this Escape. Without this check the same
			// Escape also closed the panel under it, with any typing in it.
			if (e.target instanceof Element && e.target.closest(FLOATING_LAYERS)) return;
			// A Radix layer inside the panel (a Select's list, a popover) closes
			// itself on Escape and marks the key handled, even when focus has
			// already left it. Closing the panel as well would throw it away for a
			// key meant for the dropdown. e2e/modal.spec.ts guards it.
			if (e.defaultPrevented) return;
			requestClose();
		},
		[isOpen, confirmingDiscard, requestClose],
	);

	// The same work is just as lost to a reload or a closed tab, and that is the one
	// exit this component cannot render a prompt for — the browser owns that dialog.
	useEffect(() => {
		if (!isOpen || !isDirty) return;
		const warn = (e: BeforeUnloadEvent) => e.preventDefault();
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [isOpen, isDirty]);

	// Remember the element that had focus when the modal opened so we can
	// restore focus to it on close — important for keyboard / screen reader users.
	const previouslyFocusedRef = useRef<HTMLElement | null>(null);
	useEffect(() => {
		if (isOpen) {
			previouslyFocusedRef.current =
				(typeof document !== "undefined"
					? (document.activeElement as HTMLElement | null)
					: null) ?? null;
			return () => {
				const el = previouslyFocusedRef.current;
				if (el && typeof el.focus === "function") {
					// Defer to next tick so React finishes unmounting the panel first.
					setTimeout(() => el.focus({ preventScroll: true }), 0);
				}
			};
		}
	}, [isOpen]);

	// Focus moves into the panel when it opens, after the opener is remembered
	// above. A field with autoFocus inside the panel keeps its focus.
	useEffect(() => {
		if (!isOpen) return;
		const timer = setTimeout(() => {
			const panel = panelRef.current;
			if (!panel || panel.contains(document.activeElement) || !isTopModal(panel)) return;
			panel.focus({ preventScroll: true });
		}, 0);
		return () => clearTimeout(timer);
	}, [isOpen]);

	const mounted = useSyncExternalStore(
		() => () => {},
		() => true,
		() => false,
	);
	// 768px, Tailwind's `md`, where the app stops being a phone (no tab bar).
	// Every `md:` class in this file switches at the same width. They were `sm:`
	// (640px) once, and between the two a side panel rose from below like a sheet.
	const isDesktop = useSyncExternalStore(
		(cb) => {
			const mq = window.matchMedia("(min-width: 768px)");
			mq.addEventListener("change", cb);
			return () => mq.removeEventListener("change", cb);
		},
		() => window.matchMedia("(min-width: 768px)").matches,
		() => false,
	);

	useEffect(() => {
		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [handleKeyDown]);

	const isFull = size === "full";
	const isContent = size === "content";
	// `full` means the whole viewport, sidebar included. It costs the navigation
	// while the modal is open — the trade is worth it only for a focused editing
	// surface that genuinely needs the width (a side-by-side editor and preview).
	// `content` fills the same area but stops at the sidebar, so the nav stays
	// reachable. It reads `--sidebar-offset`; set that on your shell if you use
	// this size, otherwise it falls back to the full width.
	const panelSizeClass = isFull || isContent
		? "md:max-w-full"
		: PANEL_SIZE_CLASS[size as Exclude<ModalSize, "full" | "content">];

	const containerStyle = isContent ? { left: "var(--sidebar-offset, 0px)" } : { left: 0 };

	const transition = {
		type: "tween" as const,
		ease: EASE_STANDARD,
		duration: DURATION.slow,
	};

	// Horizontal entry is a desktop-only affordance; the mobile bottom sheet is
	// unchanged so the drag handle and safe-area footer still make sense.
	const slidesFromRight = slideFrom === "right" && isDesktop;
	const panelInitial = slidesFromRight ? { x: "100%" } : { y: "100%" };
	const panelAnimate = slidesFromRight
		? { x: isOpen ? 0 : "100%" }
		: { y: isOpen ? 0 : "100%" };

	// The centred dialog: in the middle of the screen, it rises 14px and
	// grows from 98% on the spring, then leaves quicker than it came. Only on a
	// laptop. A phone keeps the bottom sheet, grab handle and all.
	if (placement === "center" && !(size in CENTER_SIZE_CLASS)) {
		throw new Error(`Modal: size "${size}" cannot be centred. Use small, medium, large or xlarge.`);
	}
	const centered = placement === "center" && isDesktop;
	const close = closePlace(isDesktop, centered, isFull || isContent || size === "panel");
	const centerHidden = { opacity: 0, y: 14, scale: 0.98 };
	const centerTransition = isOpen
		? { duration: DURATION.slow, ease: EASE_SPRING, opacity: { duration: DURATION.base, ease: EASE_STANDARD } }
		: { duration: DURATION.base, ease: EASE_STANDARD };

	// `--z-modal`, not a bare number. Every portalled popper sits above it on
	// the ladder in globals.css, which is what keeps a <Select> in here usable.
	const modalContent = show ? (
		<div className="fixed inset-0 z-(--z-modal)">
			{/* Backdrop: the blurred veil (`veil` in globals.css, where its cost on
			    machines without a graphics card is written down). */}
			<motion.div
				className="absolute inset-0 veil"
				initial={{ opacity: 0 }}
				animate={{ opacity: isOpen ? 1 : 0 }}
				transition={transition}
				onClick={requestClose}
				style={{ pointerEvents: isOpen ? "auto" : "none" }}
			/>

			{/* Panel container */}
			<div
				className={
					centered
						? // py-20: room above for the X, and the same below, so the dialog stays in the middle.
							"pointer-events-none absolute inset-0 flex items-center justify-center px-6 py-20"
						: "pointer-events-none absolute inset-y-0 right-0 md:flex md:justify-end"
				}
				style={centered ? undefined : containerStyle}
			>
				{/* Panel — bottom sheet on mobile, side panel on desktop */}
				<motion.div
					ref={panelRef}
					data-modal-panel=""
					role="dialog"
					// No aria-modal, on purpose. The Select lists and popovers inside the
					// panel portal to <body>, outside this element, and aria-modal tells a
					// screen reader everything outside the dialog is out of reach. Herbally
					// IP sets it. Nobody has checked that with a screen reader yet, and
					// Chrome's own accessibility tree can't show it. Tab still stays
					// inside the panel (keepTabInside), which needs no aria-modal.
					aria-labelledby={titleId}
					tabIndex={-1}
					initial={centered ? centerHidden : panelInitial}
					animate={centered ? (isOpen ? { opacity: 1, y: 0, scale: 1 } : centerHidden) : panelAnimate}
					transition={centered ? centerTransition : transition}
					className={
						centered
							? cn("pointer-events-auto relative flex max-h-full w-full outline-none flex-col rounded-3xl bg-card text-card-foreground shadow-pop", CENTER_SIZE_CLASS[size as keyof typeof CENTER_SIZE_CLASS])
							: cn(`pointer-events-auto outline-none absolute bottom-0 left-0 right-0 md:relative md:bottom-auto md:left-auto md:right-auto w-full md:w-auto md:flex-1 bg-card text-card-foreground shadow-pop flex flex-col rounded-t-3xl md:rounded-3xl max-h-[calc(100dvh-4.5rem-env(safe-area-inset-top))] md:max-h-full ${panelSizeClass}`, close === "left" && "md:ml-20")
					}
					style={{ willChange: "transform" }}
				>
					{/* Drag handle — mobile only */}
					<div className="flex w-full shrink-0 justify-center pt-3 pb-1.5 md:hidden">
						<div className="h-1.5 w-12 rounded-full bg-foreground/15" />
					</div>

					{/* Header. Centred, it drops the rule under it and takes the page
					    title's size. */}
					<div
						className={cn(
							"flex shrink-0 justify-between gap-2 rounded-t-3xl bg-card",
							centered ? "items-start px-6 pt-6 pb-2" : "border-b border-border px-4 py-3.5 md:px-6 md:py-4",
							!centered && (kicker || description ? "items-start" : "items-center"),
						)}
					>
						<div className="min-w-0">
							{kicker && (
								<p className="mb-1 flex items-center gap-1.5 text-small font-semibold text-brand-accent [&_svg]:size-3.5">
									{kicker}
								</p>
							)}
							<h2
								id={titleId}
								className={cn(
									"truncate font-display tracking-tight",
									centered ? "text-title" : "text-xl font-semibold md:text-2xl",
								)}
							>
								{title}
							</h2>
							{description && (
								<p className="mt-1 text-small text-muted-foreground max-md:hidden">{description}</p>
							)}
						</div>
						<div className="flex shrink-0 items-center gap-1">
							{headerActions}
							{headerActions && <div className="mx-1 h-4 w-px bg-border" />}
							{onModeChange && mode === "view" && (
								<button
									type="button"
									onClick={() => onModeChange!("edit")}
									className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-muted md:size-9"
									aria-label="Edit"
								>
									<Pencil className="h-4 w-4" />
								</button>
							)}
							<button
								type="button"
								onClick={requestClose}
								className={close === "header" ? "rounded-full bg-muted p-2 transition-colors duration-100 hover:bg-foreground/8" : cn(DETACHED_CLOSE, CLOSE_PLACE_CLASS[close])}
								aria-label="Close"
							>
								<X className={close === "header" ? "size-4" : "size-5"} />
							</button>
						</div>
					</div>

					{/* Optional Tabs */}
					{tabs && tabs.length > 0 && activeTab && onTabChange && (
						<div className="shrink-0 border-b border-border px-4 py-2 md:px-6 bg-card overflow-x-auto scrollbar-hide">
							{/* `isolate` keeps every pill under every label, so the
							    pill never covers a tab's word as it slides past. */}
							<LayoutGroup id={tabRowId}>
								<div className="isolate flex flex-nowrap gap-1 rounded-full bg-muted p-1 w-fit">
									{tabs.map((tab) => {
										const Icon = tab.icon;
										const isActive = activeTab === tab.id;
										const btnClass = isActive
											? "text-foreground"
											: "text-muted-foreground hover:text-foreground hover:bg-muted/80";
										return (
											<button
												key={tab.id}
												type="button"
												onClick={() => {
													setPickedATab(true);
													onTabChange!(tab.id);
												}}
												className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-small font-medium transition-colors duration-160 shrink-0 whitespace-nowrap ${btnClass}`}
											>
												{/* One white pill that slides to the tab you pick, like the page's tabs. */}
												{isActive && (
													<motion.span
														data-slot="modal-tab-pill"
														layoutId="modal-tab-pill"
														aria-hidden
														className="absolute inset-0 -z-10 rounded-full bg-card shadow-sm"
														transition={{ duration: DURATION.base, ease: EASE_STANDARD }}
													/>
												)}
												{Icon && <Icon className="h-3.5 w-3.5" />}
												{tab.label}
											</button>
										);
									})}
								</div>
							</LayoutGroup>
						</div>
					)}

					<FormShell asForm={asForm}>
					{/* Scrollable body */}
					<div
						className={cn(
							centered
								? "flex-1 overflow-y-auto px-6 pt-3 pb-5"
								: "flex-1 overflow-y-auto px-4 pt-4 pb-20 md:px-6 md:pt-5 md:pb-5",
							bodyClassName,
						)}
					>
						<ModalModeCtx.Provider value={mode}>
							{/* Keyed by the tab so a picked tab's body rises in, the way a page's tab does. */}
							{tabs ? (
								<div key={activeTab} data-slot="modal-tab-body" className={pickedATab ? "animate-rise" : undefined}>
									{children}
								</div>
							) : (
								children
							)}
						</ModalModeCtx.Provider>
					</div>

					{/* Optional sticky footer — safe-area padding keeps action buttons
					    clear of the phone's home indicator on the mobile bottom sheet. */}
					{footer && (
						<div
							className={
								centered
									? "shrink-0 pb-2"
									: "shrink-0 border-t border-border [padding-bottom:env(safe-area-inset-bottom)] md:[padding-bottom:0px]"
							}
						>
							{footer}
						</div>
					)}
					</FormShell>

					{/* Discard guard — covers the panel so the answer cannot be skipped by
					    clicking past it, and sits inside the panel so it travels with the
					    exit animation instead of needing a second portal. */}
					{confirmingDiscard && (
						<div
							role="alertdialog"
							aria-modal="true"
							aria-labelledby={`${titleId}-discard`}
							className="absolute inset-0 z-20 flex items-center justify-center rounded-t-3xl bg-background/80 p-4 backdrop-blur-sm md:rounded-3xl"
						>
							<div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl">
								<h3 id={`${titleId}-discard`} className="text-base font-semibold">
									Discard your changes?
								</h3>
								<p className="mt-1.5 text-sm text-muted-foreground">
									Nothing here has been saved yet. Close now and you will have to
									type it again.
								</p>
								<div className="mt-4 flex justify-end gap-2">
									<Button
										variant="outline"
										size="sm"
										onClick={() => setConfirmingDiscard(false)}
										autoFocus
									>
										Keep editing
									</Button>
									<Button variant="destructive" size="sm" onClick={discardAndClose}>
										Discard
									</Button>
								</div>
							</div>
						</div>
					)}
				</motion.div>
			</div>
		</div>
	) : null;

	if (!mounted) return null;
	return createPortal(modalContent, document.body);
}

/**
 * The props whose *last open value* has to survive the exit animation.
 *
 * A parent almost always closes a detail panel by clearing the record it was
 * showing — `setSelectedId(null)` flips `isOpen` false and empties `children` in
 * the same render. Without a latch the panel would slide out empty.
 */
type LatchedProps = Pick<
	ModalProps,
	| "title"
	| "placement"
	| "kicker"
	| "description"
	| "children"
	| "footer"
	| "headerActions"
	| "tabs"
	| "activeTab"
	| "onTabChange"
	| "mode"
	| "onModeChange"
	| "size"
	| "bodyClassName"
	| "asForm"
>;

/**
 * Side panel on desktop (or a centred dialog, with `placement="center"`),
 * bottom sheet on mobile.
 *
 * This outer component does one thing: hold the last props the panel was open
 * with, so the exit animation still has something to render. Everything else
 * lives in `ModalPanel`, which is a plain component with no refs — keeping the
 * escape hatch to the two lines below rather than spreading it through 250 lines
 * of markup.
 */
/* eslint-disable react-hooks/refs -- The latch below is the deliberate exception,
   and it is bounded to this one function. Reading and writing a ref during render
   is normally unsafe because React may discard a render; here a discarded render
   would have written exactly the value the re-render writes, so nothing stale can
   survive. React's own docs name "information from previous renders" as a valid
   ref use. Everything that renders markup lives in ModalPanel, which touches no
   refs at all. */
export function Modal(props: ModalProps) {
	const { isOpen, onClose, slideFrom, isDirty, onDiscard, ...latchable } = props;

	// The one ref read/write during render in this file. It is safe here in a way
	// the lint rule cannot see: a render React discards would write exactly the
	// same value a re-render writes, so a torn-up render leaves nothing stale
	// behind. React's own docs name "information from previous renders" as a
	// legitimate ref use.
	const latchedRef = useRef<LatchedProps>(latchable);
	if (isOpen) {
		latchedRef.current = latchable;
	}

	const latched = latchedRef.current;

	return (
		<ModalPanel
			{...latched}
			isOpen={isOpen}
			onClose={onClose}
			slideFrom={slideFrom}
			isDirty={isDirty}
			onDiscard={onDiscard}
		/>
	);
}
/* eslint-enable react-hooks/refs */

/**
 * A modal's footer row: an optional note on the left, then the buttons, the
 * primary one last. When the buttons leave the note too little room, they move
 * to a line of their own under it. On a phone the note hides and the buttons
 * share the width.
 */
export function ModalFooter({ note, children }: { note?: React.ReactNode; children: React.ReactNode }) {
	// The note's min width is what pushes the buttons down: before it, four buttons
	// on an order squeezed the note into a column a word or two wide.
	// The buttons wrap as one group, so they never split around the note.
	// A button that doesn't fit takes a line of its own. Without the wrap it
	// pushed the first one off the screen. On a phone the buttons share the width,
	// links too: Print confirmation is a link styled as a button.
	return (
		<div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-3 px-4 py-3 md:px-6 md:py-4">
			{note && <p className="min-w-56 flex-1 text-small text-muted-foreground max-md:hidden">{note}</p>}
			<div className="flex flex-wrap items-center justify-end gap-2.5 max-md:flex-1 max-md:[&>*]:flex-1">
				{children}
			</div>
		</div>
	);
}
