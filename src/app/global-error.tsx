"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Portfolio root error", error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>Recover portfolio · Ari Swerdlow</title>
      </head>
      <body style={{ margin: 0, background: "#f6f7f5", color: "#13221b", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
          <section
            style={{
              width: "min(100%, 560px)",
              border: "1px solid #cad4cd",
              borderRadius: 12,
              padding: 32,
              background: "#ffffff",
            }}
            aria-labelledby="global-error-title"
          >
            <p style={{ margin: 0, color: "#1e4d3a", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", fontSize: 12 }}>
              Site recovery
            </p>
            <h1 id="global-error-title" style={{ margin: "12px 0", fontSize: "clamp(2rem, 6vw, 3.2rem)", lineHeight: 1.05 }}>
              The portfolio needs a clean restart.
            </h1>
            <p style={{ lineHeight: 1.6, color: "#4a5d53" }}>
              Retry the page. If recovery fails, return to the homepage using the link below.
            </p>
            {error.digest ? <p style={{ fontFamily: "monospace", fontSize: 12, color: "#5d7066" }}>Reference: {error.digest}</p> : null}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
              <button
                type="button"
                onClick={() => retry()}
                style={{
                  border: "1px solid #1e4d3a",
                  borderRadius: 6,
                  background: "#1e4d3a",
                  color: "#ffffff",
                  padding: "12px 18px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Try again
              </button>
              <Link
                href="/"
                style={{
                  border: "1px solid #9eb0a5",
                  borderRadius: 6,
                  color: "#13221b",
                  padding: "12px 18px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Return home
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
