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
        className="w-full max-w-xl rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-7 shadow-[var(--shadow-subtle)] sm:p-10"
        aria-labelledby="error-title"
      >
        <p className="eyebrow text-[var(--terracotta)]">Recoverable error</p>
        <h1
          id="error-title"
          className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl"
        >
          This view lost the thread.
        </h1>
        <p className="mt-4 max-w-lg leading-relaxed text-[var(--ink-muted)]">
          Your browser is still responsive. Retry this view first; if the problem persists, return
          to the portfolio without losing access to the rest of the work.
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
