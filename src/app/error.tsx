"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Portfolio route error", error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center px-4 py-16">
      <section
        className="w-full max-w-xl rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-7 sm:p-10"
        aria-labelledby="error-title"
      >
        <h1
          id="error-title"
          className="font-display text-3xl font-bold tracking-tight sm:text-5xl"
        >
          Something failed to load on this page.
        </h1>
        <p className="mt-4 max-w-lg leading-relaxed text-[var(--ink-muted)]">
          Try reloading this view, or return to the homepage.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-xs text-[var(--ink-subtle)]">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className="btn-primary">
            Try this view again
          </button>
          <Link href="/" className="btn-secondary">
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
