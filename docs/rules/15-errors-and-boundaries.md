# Errors, Boundaries & Session Expiry

> Read this before you handle a failure, or wonder what a user sees when something breaks.
> Last verified against the code: 30 Sep 2026.

Guardrail: [`../../CLAUDE.md`](../../CLAUDE.md) §15.

---

## 1. What & why

Three different failures need three different answers, and the common mistake is giving
them all the same one:

- **A request failed.** The page still works. Show it where the data would have been.
- **A component threw.** That page is gone; the rest of the app is fine. Keep the shell.
- **The session ended.** Nothing will work again until they sign in. Say so, and let them
  copy what they had first.
- **The server can't be reached.** The session may be fine. Say the server is down and
  offer to try again. Never call it a session that ended: signing in again won't help, and
  the next attempt would fail the same way.

An app with no error boundary answers all three with a white screen.

## 2. The rules

- Every list surfaces its query error through `<DataView error onRetry>`. See
  [`07-list-pages.md`](07-list-pages.md).
- Mutation errors go through `notify.fromError(err, "Could not …")` in the hook's
  `onError`. See [`05-mutations-and-toasts.md`](05-mutations-and-toasts.md).
- Errors from the API are `AppError` with `.statusCode` and `.message`. Narrow with
  `err instanceof AppError`, never with a string match on the message.
- Do not delete the four boundary files. Each covers a different blast radius.
- Log through `logger` (`@/lib/utilities`), never a bare `console.error`.
- **Never navigate away because a request failed.** Raise the session flag and let the
  dialog ask.

## 3. How it works here

| File | Catches | Keeps working |
|---|---|---|
| `src/app/(dashboard)/dashboard/error.tsx` | A throw inside one dashboard page | The sidebar and top bar — the user can navigate away |
| `src/app/error.tsx` | A throw anywhere else under the root layout | The document; offers a retry |
| `src/app/global-error.tsx` | A throw in the root layout itself | Nothing — it renders its own `<html>`, with inline styles, because the layout that would provide them is what failed |
| `src/app/not-found.tsx` | An unmatched route | Everything |

Order matters: the **innermost** boundary wins, which is why the dashboard one exists. The
root `error.tsx` would replace the whole screen and strand the user on a dead page.

`error.digest` is surfaced in the UI on purpose. In production the client-side stack is
stripped, so the digest is the only handle that ties a user's report to a server log line.

"Try again" calls `retry()`, which fetches the segment's server data again and then
re-renders. Don't call `reset()` there: it only re-renders on the client, so a page whose
server render failed fails again the same way. `error` is typed `unknown`, because a Client
Component can throw anything, `null` included. Read the digest with `errorDigest(error)`
(`@/lib/utilities`), never `error.digest`.

### Server unreachable

`(dashboard)/layout.tsx` loads the signed-in user with `useMe()`. If that fails with a 401 or
403, the session ended and the layout raises the session flag below. If it fails any other
way, the layout shows `<ServerUnreachable>` (`src/components/layout/`) in place of the page,
with a "Try again" button that fetches the user again. Before this, both cases looked the
same: a dashboard with an empty menu and no explanation.

A refresh that fails with anything but a 401 is the same case, not an expired session. The
api-client throws a 503 `AppError`, and the request's own error state shows it.

### Session expiry

`apiClient` raises a flag; it does not navigate.

```
refresh fails → useSessionStore.markExpired(currentPath)
              → <SessionExpiredDialog> opens
              → user clicks "Sign in again"
              → queryClient.clear() + push /login?redirect=<path>
```

The old behaviour was `window.location.href = "/login"`, straight from the api-client. That
is a navigation, so anything typed and unsaved went with it — on a long form, minutes of
work, with no warning. Nothing *could* warn: the decision was made three layers below the
form. The dialog has no cancel button, because nothing on the page will load any more and
offering to stay would be a lie; what it buys is a beat to copy what is on screen.

Repeat notifications are ignored — six queries in flight report the same dead session six
times, and the first one already told the truth.

**A deliberate sign-out is not an expired session.** `useLogout` drops the cookies and clears
the query cache while the dashboard is still mounted, so any query that refetches in that gap
gets a 401. Influen shipped the result: its logout also cleared a saved store, that
re-rendered the shell, and "Your session has ended" appeared on the login page at someone
who had just clicked Sign out. The plain template does not re-render there, so it never
showed here, but the first project that clears anything on logout would hit it.

```
useLogout onMutate → beginSignOut()      markExpired is ignored from here on
<LoginForm> mounts → clearExpired()      closes any dialog, keeps the sign-out flag
useLogin onSuccess → reset()             a new session; real expiries count again
useLogout onError  → cancelSignOut()     still signed in; real expiries count again
```

The flag is raised before the request, not in `onSuccess`: the 401s arrive a beat later, so
a flag set on success is already too late. `<LoginForm>` must not call `reset()`, because the
login page can mount before the last 401s land. `session-store.test.ts` pins each of these.

## 4. Deliberately not done

| Not done | Why |
|---|---|
| **No global React Query `onError`** | The useful message is domain-specific. A generic "Request failed" toast trains people to ignore toasts. |
| **No error reporting service wired up** | `logger` is the seam. Point it at Sentry or Datadog in one file, without touching a call site. |
| **The session dialog has no "stay on this page" option** | Nothing will load. A dismissible dialog would make a dead app look alive. |
| **`error.tsx` does not retry automatically** | The user presses the button. An automatic retry loop on a deterministic render error spins forever. |

## 5. New module checklist

1. Thread `error` and `onRetry` from the list hook into `<DataView>`.
2. Every mutation's `onError` is `notify.fromError`. No per-module error helper.
3. Narrow with `instanceof AppError`.
4. `logger.error` for anything worth knowing about, never `console`.

## 6. How to re-check this doc

```bash
# The four boundaries exist.
ls src/app/error.tsx src/app/global-error.tsx src/app/not-found.tsx "src/app/(dashboard)/dashboard/error.tsx"
```

```bash
# Bare console calls in app code. Expect only lib/utilities/logger.ts.
grep -rn "console\.\(log\|error\|warn\)" src/ | grep -v "src/lib/utilities/logger.ts"
```

```bash
# Navigation on failure. Expect zero — the session store handles it.
# Assignment only, comments stripped: reading `location.href` to build a URL is
# fine, and session-store.ts quotes the old bad line in its docstring.
grep -rnE "location\.href\s*=" src/ | grep -vE ":\s*\*|//"
```

```bash
# Routes missing a loading.tsx beside their page.tsx. Expect zero. The design
# page and the e2e fixture load no data, so the dashboard's own skeleton covers
# them, and they are left out.
for p in $(find "src/app/(dashboard)" -name page.tsx | grep -v "/design/\|/e2e-fixtures/"); do
  [ -f "$(dirname "$p")/loading.tsx" ] || echo "no loading.tsx: $p"
done
```
