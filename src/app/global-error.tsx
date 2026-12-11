"use client";

// Imported directly rather than through the barrel: this file loads as little as it can.
import { errorDigest } from "@/lib/utilities/error-digest";

/**
 * The last resort: an error thrown by the root layout itself.
 *
 * This boundary replaces the entire document, so it must render its own `<html>`
 * and `<body>` — the layout that would normally provide them is what failed. It
 * also cannot use the app's providers or fonts for the same reason, so the styling
 * here is deliberately inline and self-contained.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest = errorDigest(error);
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // --background and --foreground in globals.css, which isn't loaded here. Change with them.
          background: "#f4f6fa",
          color: "#151a29",
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <div style={{ maxWidth: "28rem", padding: "1.5rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.125rem", fontWeight: 600, margin: "0 0 0.5rem" }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#606675", margin: "0 0 1.25rem" }}>
            The application failed to start. Reloading usually clears it.
          </p>
          {digest && (
            <p
              style={{
                fontSize: "0.75rem",
                color: "#606675",
                fontFamily: "ui-monospace, monospace",
                margin: "0 0 1.25rem",
              }}
            >
              Reference: {digest}
            </p>
          )}
          <button
            onClick={() => retry()}
            style={{
              border: "1px solid #dcdfe8",
              background: "#fff",
              borderRadius: "0.5rem",
              padding: "0.5rem 1rem",
              fontSize: "0.875rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
