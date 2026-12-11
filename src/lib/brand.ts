/**
 * The names people see: the sidebar, the tab title, the installed app and the
 * sign-in page all read them from here. Rebranding: see docs/REBRAND.md.
 */

/** The app's name. Set NEXT_PUBLIC_APP_NAME in .env, or change the fallback here. */
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "My App";

/** The small line under the name, beside the logo in the sidebar. */
export const APP_DETAIL = "Workspace";
