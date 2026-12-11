// ── Global error class ─────────────────────────────────────────────────────────
export class AppError extends Error {
  statusCode: number;
  detail: unknown;
  data: unknown;

  constructor(message: string, statusCode: number, detail?: unknown, data?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.detail = detail;
    this.data = data;
  }
}

// ── Shared pagination types ────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginationParams {
  skip?: number;
  limit?: number;
}

// ── Common list result ─────────────────────────────────────────────────────────
export interface ListResult<T> {
  items: T[];
  total: number;
}

// ── Nav item types ─────────────────────────────────────────────────────────────
/** A count that waits on someone ("waiting", turmeric), or that work at zero ("done", a green tick). */
export type NavBadgeTone = "waiting" | "done";

export interface NavItem {
  name: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  /** A count beside the item. Leave `badgeTone` out for a plain grey number. */
  badge?: string | number;
  badgeTone?: NavBadgeTone;
  /**
   * Section heading this item sits under in the sidebar. Items with no group are
   * rendered first, ungrouped. Once an app passes about eight modules a flat list
   * stops being scannable — this is what keeps it navigable.
   */
  group?: string;
  /** The one-word label the phone's tab bar has room for. Needed by every item in PHONE_TAB_HREFS. */
  short?: string;
  subItems?: NavItem[];
}

export interface PermissionedNavItem extends NavItem {
  permission?: string;
  permissions?: string[];
  subItems?: PermissionedNavItem[];
}

// ── Utility types ──────────────────────────────────────────────────────────────
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
