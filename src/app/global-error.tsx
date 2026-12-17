"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          boxSizing: "border-box",
          background:
            "radial-gradient(ellipse at 8% 0%, rgb(116 201 67 / 10%), transparent 34rem), radial-gradient(ellipse at 96% 12%, rgb(255 180 55 / 10%), transparent 30rem), #fffdf6",
          color: "#18392c",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "34rem",
            background: "#ffffff",
            border: "1px solid #e3e5cd",
            borderRadius: "2rem",
            padding: "2.75rem 1.75rem",
            textAlign: "center",
            boxShadow: "0 28px 60px -32px rgba(20, 90, 60, 0.4)",
          }}
        >
          <div
            aria-hidden
            style={{
              width: "4rem",
              height: "4rem",
              margin: "0 auto",
              display: "grid",
              placeItems: "center",
              borderRadius: "1rem",
              background: "#ffebe5",
              color: "#f36e58",
              fontSize: "1.75rem",
              fontWeight: 800,
            }}
          >
            !
          </div>
          <p
            style={{
              margin: "1.25rem 0 0",
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#f36e58",
            }}
          >
            GreenBasket hit a snag
          </p>
          <h1
            style={{
              margin: "0.75rem 0 0",
              fontSize: "1.85rem",
              lineHeight: 1.1,
              fontWeight: 800,
              letterSpacing: "-0.035em",
              color: "#145a3c",
            }}
          >
            The application couldn&apos;t load this screen.
          </h1>
          <p
            style={{
              margin: "1rem auto 0",
              maxWidth: "26rem",
              fontSize: "0.95rem",
              lineHeight: 1.65,
              color: "#647468",
            }}
          >
            Something unexpected interrupted GreenBasket. Your cart and account are safe —
            reload the page to try again.
          </p>
          {error.digest ? (
            <p
              style={{
                margin: "0.9rem auto 0",
                display: "inline-block",
                borderRadius: "999px",
                background: "#fffdf6",
                padding: "0.3rem 0.8rem",
                fontSize: "0.7rem",
                fontWeight: 600,
                color: "#647468",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <div
            style={{
              marginTop: "1.9rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0.75rem",
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                cursor: "pointer",
                border: "none",
                borderRadius: "999px",
                background: "#145a3c",
                color: "#fffdf6",
                padding: "0.85rem 1.6rem",
                fontSize: "0.875rem",
                fontWeight: 600,
              }}
            >
              Try again
            </button>
            {/* A full page load is the safest recovery when the root layout failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                borderRadius: "999px",
                border: "1px solid rgba(20, 90, 60, 0.15)",
                background: "#ffffff",
                color: "#145a3c",
                padding: "0.85rem 1.6rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
