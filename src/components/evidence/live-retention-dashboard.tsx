"use client";

import { useEffect, useState } from "react";

interface LiveCohortSummary {
  backend: "supabase" | "memory";
  updatedAt: string;
  totalEvents: number;
  uniqueUsers: number;
  activatedUsers: number;
  repeatCoreUsers: number;
  activationPct: number | null;
  repeatCorePct: number | null;
  retentionBuckets: Record<string, number>;
  apps: { appId: string; events: number; uniqueUsers: number }[];
}

export function LiveRetentionDashboard() {
  const [summary, setSummary] = useState<LiveCohortSummary | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/cohort", { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveCohortSummary | null) => {
        if (data) {
          setSummary(data);
          setStatus("ready");
        } else {
          setStatus("error");
        }
      })
      .catch(() => setStatus("error"));
    return () => controller.abort();
  }, []);

  return (
    <div
      className="mt-8 rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-6"
      aria-label="Live cohort retention telemetry"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--forest)]">
            Live ingestion endpoint · /api/cohort
          </p>
          <h3 className="mt-1 font-display text-xl font-bold">Real cohort telemetry snapshot</h3>
        </div>
        <span className="font-mono text-xs text-[var(--ink-subtle)]">
          {status === "loading"
            ? "Loading live snapshot…"
            : status === "error"
              ? "Snapshot unavailable"
              : summary?.backend === "supabase"
                ? "Backed by Supabase Postgres"
                : "Local memory buffer (set SUPABASE_URL to persist)"}
        </span>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
        <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-4">
          <dt className="font-mono text-xs uppercase text-[var(--ink-subtle)]">Anonymous cohorts</dt>
          <dd className="mt-1 font-display text-3xl font-bold text-[var(--ink)]">
            {summary ? summary.uniqueUsers : "—"}
          </dd>
        </div>
        <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-4">
          <dt className="font-mono text-xs uppercase text-[var(--ink-subtle)]">Activation (≥ 1 core)</dt>
          <dd className="mt-1 font-display text-3xl font-bold text-[var(--forest)]">
            {summary?.activationPct !== null && summary?.activationPct !== undefined
              ? `${summary.activationPct}%`
              : "Awaiting data"}
          </dd>
        </div>
        <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-4">
          <dt className="font-mono text-xs uppercase text-[var(--ink-subtle)]">Repeat core (≥ 2)</dt>
          <dd className="mt-1 font-display text-3xl font-bold text-[var(--forest)]">
            {summary?.repeatCorePct !== null && summary?.repeatCorePct !== undefined
              ? `${summary.repeatCorePct}%`
              : "Awaiting data"}
          </dd>
        </div>
        <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-4">
          <dt className="font-mono text-xs uppercase text-[var(--ink-subtle)]">Events ingested</dt>
          <dd className="mt-1 font-display text-3xl font-bold text-[var(--ink)]">
            {summary ? summary.totalEvents : "—"}
          </dd>
        </div>
      </dl>

      <p className="mt-4 font-mono text-xs leading-relaxed text-[var(--ink-subtle)]">
        Honest reporting rule: zero simulated retention numbers are ever displayed. Percentages
        populate only once real anonymous cohorts post to <code>/api/cohort</code>.
      </p>
    </div>
  );
}
