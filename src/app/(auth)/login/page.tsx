import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { AUTH_WIDTH } from "../auth-width";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

/**
 * A server component, like every other `page.tsx`. The interactivity lives one
 * level down in `<LoginForm>`. See `docs/rules/08-components-and-routing.md`.
 *
 * Two panels: "Welcome back." and the form on a white card, and on a laptop the
 * brand panel beside it. Below 1024px it is the form alone. The panel's words
 * are a placeholder: a project writes its own.
 */
export default function LoginPage() {
  return (
    <div className={cn(AUTH_WIDTH, "relative grid content-center gap-5 pt-2 pb-5 lg:grid-cols-[0.94fr_1.06fr] lg:content-stretch")}>
      <section className="grid place-items-center rounded-xl bg-card px-5 py-7 shadow-card sm:px-10 sm:py-10 lg:py-16">
        <div className="w-full max-w-sm animate-rise">
          <h1 className="font-display text-greeting text-foreground">
            Welcome <em className="font-normal text-brand-accent">back.</em>
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:mt-4">Sign in to pick up where you left off.</p>
          <div className="mt-6 sm:mt-8">
            <LoginForm />
          </div>
          {/* The backend template has no reset flow, so this says who can help instead of linking to nothing. */}
          <p className="mt-5 text-small text-muted-foreground sm:mt-6">Forgot your password? Ask your admin to reset it.</p>
        </div>
      </section>
      <aside className="relative hidden overflow-hidden rounded-xl bg-brand p-12 text-on-brand lg:flex xl:p-16">
        <div className="relative flex w-full flex-col justify-between gap-10">
          <p className="font-display text-hero text-on-brand">
            All your work,
            <br />
            in one place.
          </p>
          <p className="max-w-xs text-small text-balance text-on-brand-muted">
            Sign in with the account your admin set up for you.
          </p>
        </div>
      </aside>
    </div>
  );
}
