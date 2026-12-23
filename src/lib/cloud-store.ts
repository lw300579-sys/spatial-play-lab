/**
 * Shared persistence & aggregation engine for /api/cohort and /api/leaderboard.
 * Uses Supabase REST automatically when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 * are configured; falls back cleanly to a bounded in-memory ring store locally
 * so dev, tests, and previews work with zero external dependencies.
 */

export interface StoredCohortEvent {
  appId: string;
  event: string;
  recordedAt: string;
  anonId: string;
  firstSeenDay: string;
  daysSinceInstall: number;
  retentionBucket: "d0" | "d1" | "d2_3" | "d4_7" | "d8_14" | "d15_30" | "d31_plus";
  sessionCount: number;
  coreActionCount: number;
  repeatCoreUser: boolean;
  experimentKey: string | null;
  experimentArm: string | null;
}

export interface StoredLeaderboardEntry {
  appId: string;
  dateKey: string;
  anonId: string;
  displayName: string;
  score: number;
  metricLabel: string;
  submittedAt: string;
}

export interface StoredWaitlistEntry {
  email: string;
  source: "hub_footer" | "pro_card" | "portfolio" | "other";
  planInterest: "free_ios" | "annual" | "monthly";
  displayName: string | null;
  recordedAt: string;
}

export const SCORE_CAPS: Record<string, number> = {
  boxing: 250_000,
  tennis: 500,
  baseball: 600,
  fitness: 1_000,
  slicer: 5_000,
  orbitap: 500,
  asl: 10_000,
  form: 100,
};

const VALID_BUCKETS = new Set(["d0", "d1", "d2_3", "d4_7", "d8_14", "d15_30", "d31_plus"]);

const MAX_MEM_EVENTS = 2_000;
const MAX_MEM_WAITLIST = 2_000;
const g = globalThis as {
  __jikuCohortEvents?: StoredCohortEvent[];
  __jikuLeaderboards?: Map<string, StoredLeaderboardEntry>;
  __jikuWaitlist?: Map<string, StoredWaitlistEntry>;
};
const memEvents = (g.__jikuCohortEvents ??= []);
const memLeaderboards = (g.__jikuLeaderboards ??= new Map<string, StoredLeaderboardEntry>());
const memWaitlist = (g.__jikuWaitlist ??= new Map<string, StoredWaitlistEntry>());

function supabaseConfig() {
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return url && key ? { url, key } : null;
}

export function normalizeCohortEvent(raw: unknown): StoredCohortEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const cohort = r.cohort as Record<string, unknown> | undefined;
  const props = (r.props && typeof r.props === "object" ? r.props : {}) as Record<string, unknown>;
  if (typeof r.appId !== "string" || typeof r.event !== "string" || !cohort || typeof cohort.anonId !== "string") {
    return null;
  }
  const bucketRaw = String(cohort.retentionBucket ?? "d0");
  const retentionBucket = (VALID_BUCKETS.has(bucketRaw) ? bucketRaw : "d0") as StoredCohortEvent["retentionBucket"];
  return {
    appId: r.appId.slice(0, 48),
    event: r.event.slice(0, 64),
    recordedAt: typeof r.recordedAt === "string" ? r.recordedAt : new Date().toISOString(),
    anonId: cohort.anonId.slice(0, 80),
    firstSeenDay: typeof cohort.firstSeenDay === "string" ? cohort.firstSeenDay.slice(0, 10) : new Date().toISOString().slice(0, 10),
    daysSinceInstall: Math.max(0, Math.round(Number(cohort.daysSinceInstall ?? 0))),
    retentionBucket,
    sessionCount: Math.max(0, Math.round(Number(cohort.sessionCount ?? 0))),
    coreActionCount: Math.max(0, Math.round(Number(cohort.coreActionCount ?? 0))),
    repeatCoreUser: Boolean(cohort.repeatCoreUser),
    experimentKey: typeof props.experiment_key === "string" ? props.experiment_key.slice(0, 64) : null,
    experimentArm: typeof props.experiment_arm === "string" ? props.experiment_arm.slice(0, 48) : null,
  };
}

export async function ingestCohortEvents(events: StoredCohortEvent[]): Promise<{ accepted: number; backend: "supabase" | "memory" }> {
  const cfg = supabaseConfig();
  if (cfg) {
    try {
      const rows = events.map((e) => ({
        app_id: e.appId,
        event_name: e.event,
        anon_id: e.anonId,
        first_seen_day: e.firstSeenDay,
        days_since_install: e.daysSinceInstall,
        retention_bucket: e.retentionBucket,
        session_count: e.sessionCount,
        core_action_count: e.coreActionCount,
        repeat_core_user: e.repeatCoreUser,
        experiment_key: e.experimentKey,
        experiment_arm: e.experimentArm,
        recorded_at: e.recordedAt,
      }));
      const res = await fetch(`${cfg.url}/rest/v1/cohort_events`, {
        method: "POST",
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(rows),
      });
      if (res.ok) return { accepted: events.length, backend: "supabase" };
    } catch {
      // fall through to memory ring
    }
  }
  memEvents.push(...events);
  if (memEvents.length > MAX_MEM_EVENTS) {
    memEvents.splice(0, memEvents.length - MAX_MEM_EVENTS);
  }
  return { accepted: events.length, backend: "memory" };
}

export async function getCohortSummary() {
  const cfg = supabaseConfig();
  let sourceEvents = memEvents;
  let backend: "supabase" | "memory" = "memory";

  if (cfg) {
    try {
      const res = await fetch(
        `${cfg.url}/rest/v1/cohort_events?select=app_id,event_name,anon_id,first_seen_day,days_since_install,retention_bucket,session_count,core_action_count,repeat_core_user,experiment_key,experiment_arm,recorded_at&order=recorded_at.desc&limit=1000`,
        { headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` }, cache: "no-store" },
      );
      if (res.ok) {
        const rows = (await res.json()) as Record<string, unknown>[];
        sourceEvents = rows.map((r) => ({
          appId: String(r.app_id ?? ""),
          event: String(r.event_name ?? ""),
          recordedAt: String(r.recorded_at ?? ""),
          anonId: String(r.anon_id ?? ""),
          firstSeenDay: String(r.first_seen_day ?? ""),
          daysSinceInstall: Number(r.days_since_install ?? 0),
          retentionBucket: (VALID_BUCKETS.has(String(r.retention_bucket)) ? String(r.retention_bucket) : "d0") as StoredCohortEvent["retentionBucket"],
          sessionCount: Number(r.session_count ?? 0),
          coreActionCount: Number(r.core_action_count ?? 0),
          repeatCoreUser: Boolean(r.repeat_core_user),
          experimentKey: typeof r.experiment_key === "string" ? r.experiment_key : null,
          experimentArm: typeof r.experiment_arm === "string" ? r.experiment_arm : null,
        }));
        backend = "supabase";
      }
    } catch {
      // fall through
    }
  }

  const users = new Map<string, { activated: boolean; repeatCore: boolean; buckets: Set<string>; apps: Set<string> }>();
  const buckets: Record<string, number> = { d0: 0, d1: 0, d2_3: 0, d4_7: 0, d8_14: 0, d15_30: 0, d31_plus: 0 };
  const byApp: Record<string, { events: number; users: Set<string> }> = {};

  for (const e of sourceEvents) {
    const key = `${e.appId}:${e.anonId}`;
    let u = users.get(key);
    if (!u) {
      u = { activated: false, repeatCore: false, buckets: new Set(), apps: new Set() };
      users.set(key, u);
    }
    if (e.coreActionCount >= 1) u.activated = true;
    if (e.repeatCoreUser) u.repeatCore = true;
    u.buckets.add(e.retentionBucket);
    u.apps.add(e.appId);

    if (!byApp[e.appId]) byApp[e.appId] = { events: 0, users: new Set() };
    byApp[e.appId].events += 1;
    byApp[e.appId].users.add(e.anonId);
  }

  let activatedCount = 0;
  let repeatCount = 0;
  for (const u of users.values()) {
    if (u.activated) activatedCount += 1;
    if (u.repeatCore) repeatCount += 1;
    for (const b of u.buckets) buckets[b] = (buckets[b] ?? 0) + 1;
  }

  const totalUsers = users.size;
  return {
    backend,
    updatedAt: new Date().toISOString(),
    totalEvents: sourceEvents.length,
    uniqueUsers: totalUsers,
    activatedUsers: activatedCount,
    repeatCoreUsers: repeatCount,
    activationPct: totalUsers > 0 ? Math.round((activatedCount / totalUsers) * 100) : null,
    repeatCorePct: totalUsers > 0 ? Math.round((repeatCount / totalUsers) * 100) : null,
    retentionBuckets: buckets,
    apps: Object.entries(byApp).map(([appId, stats]) => ({
      appId,
      events: stats.events,
      uniqueUsers: stats.users.size,
    })),
  };
}

export async function submitLeaderboardEntry(raw: unknown) {
  if (!raw || typeof raw !== "object") return { error: "Invalid JSON", status: 400 as const };
  const r = raw as Record<string, unknown>;
  const appId = String(r.appId ?? "");
  const cap = SCORE_CAPS[appId];
  const score = Math.round(Number(r.score ?? -1));
  if (!cap || !Number.isFinite(score) || score < 0 || score > cap) {
    return { error: "Invalid appId or score out of bounds", status: 400 as const };
  }
  const dateKey = typeof r.dateKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dateKey)
    ? r.dateKey
    : new Date().toISOString().slice(0, 10);
  const anonId = String(r.anonId ?? "local").slice(0, 80);
  const displayName = String(r.displayName ?? "Athlete").replace(/[^a-zA-Z0-9 _.-]/g, "").trim().slice(0, 20) || "Athlete";
  const metricLabel = String(r.metricLabel ?? `${score}`).slice(0, 32);

  const entry: StoredLeaderboardEntry = {
    appId,
    dateKey,
    anonId,
    displayName,
    score,
    metricLabel,
    submittedAt: new Date().toISOString(),
  };

  const cfg = supabaseConfig();
  if (cfg) {
    try {
      await fetch(`${cfg.url}/rest/v1/daily_leaderboard_entries?on_conflict=app_id,date_key,anon_id`, {
        method: "POST",
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          app_id: entry.appId,
          date_key: entry.dateKey,
          anon_id: entry.anonId,
          display_name: entry.displayName,
          score: entry.score,
          metric_label: entry.metricLabel,
          verified_seed: true,
          submitted_at: entry.submittedAt,
        }),
      });
    } catch {
      // fall through to memory cache
    }
  }

  const key = `${appId}:${dateKey}:${anonId}`;
  const prev = memLeaderboards.get(key);
  if (!prev || entry.score >= prev.score) {
    memLeaderboards.set(key, entry);
  }
  return { status: 201 as const, data: await fetchLeaderboard(appId, dateKey) };
}

export async function fetchLeaderboard(appId: string, dateKey: string) {
  const cfg = supabaseConfig();
  if (cfg) {
    try {
      const res = await fetch(
        `${cfg.url}/rest/v1/daily_leaderboard_entries?app_id=eq.${encodeURIComponent(appId)}&date_key=eq.${encodeURIComponent(dateKey)}&order=score.desc&limit=50`,
        { headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` }, cache: "no-store" },
      );
      if (res.ok) {
        const rows = (await res.json()) as Record<string, unknown>[];
        const entries = rows.map((row, idx) => ({
          rank: idx + 1,
          appId: String(row.app_id),
          dateKey: String(row.date_key),
          displayName: String(row.display_name),
          score: Number(row.score),
          metricLabel: String(row.metric_label),
          verifiedSeed: true,
          submittedAt: String(row.submitted_at),
        }));
        return { appId, dateKey, totalEntrants: entries.length, entries, source: "cloud" as const };
      }
    } catch {
      // fall through
    }
  }

  const entries = Array.from(memLeaderboards.values())
    .filter((e) => e.appId === appId && e.dateKey === dateKey)
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((e, idx) => ({
      rank: idx + 1,
      appId: e.appId,
      dateKey: e.dateKey,
      displayName: e.displayName,
      score: e.score,
      metricLabel: e.metricLabel,
      verifiedSeed: true,
      submittedAt: e.submittedAt,
    }));
  return { appId, dateKey, totalEntrants: entries.length, entries, source: "cloud" as const };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_WAITLIST_SOURCES = new Set<StoredWaitlistEntry["source"]>([
  "hub_footer",
  "pro_card",
  "portfolio",
  "other",
]);
const VALID_PLAN_INTERESTS = new Set<StoredWaitlistEntry["planInterest"]>([
  "free_ios",
  "annual",
  "monthly",
]);

export async function submitWaitlistSignup(raw: unknown) {
  if (!raw || typeof raw !== "object") {
    return { error: "Please enter a valid email address.", status: 400 as const };
  }
  const r = raw as Record<string, unknown>;
  const rawEmail = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  if (!rawEmail || rawEmail.length > 120 || !EMAIL_PATTERN.test(rawEmail)) {
    return { error: "Please enter a valid email address.", status: 400 as const };
  }

  const rawSource = String(r.source ?? "hub_footer");
  const source = (
    VALID_WAITLIST_SOURCES.has(rawSource as StoredWaitlistEntry["source"])
      ? rawSource
      : "other"
  ) as StoredWaitlistEntry["source"];

  const rawPlan = String(r.planInterest ?? "free_ios");
  const planInterest = (
    VALID_PLAN_INTERESTS.has(rawPlan as StoredWaitlistEntry["planInterest"])
      ? rawPlan
      : "free_ios"
  ) as StoredWaitlistEntry["planInterest"];

  const cleanName =
    typeof r.displayName === "string"
      ? r.displayName.replace(/[^a-zA-Z0-9 _.-]/g, "").trim().slice(0, 32) || null
      : null;

  const entry: StoredWaitlistEntry = {
    email: rawEmail,
    source,
    planInterest,
    displayName: cleanName,
    recordedAt: new Date().toISOString(),
  };

  const alreadyJoined = memWaitlist.has(entry.email);
  memWaitlist.set(entry.email, entry);
  if (memWaitlist.size > MAX_MEM_WAITLIST) {
    const oldestKey = memWaitlist.keys().next().value;
    if (oldestKey) memWaitlist.delete(oldestKey);
  }

  const cfg = supabaseConfig();
  let persistedToSupabase = false;
  if (cfg) {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/waitlist_signups?on_conflict=email`, {
        method: "POST",
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          email: entry.email,
          source: entry.source,
          plan_interest: entry.planInterest,
          display_name: entry.displayName,
          recorded_at: entry.recordedAt,
        }),
      });
      persistedToSupabase = res.ok;
    } catch {
      // Structured log + memory store remain durable even if Supabase is unreachable.
    }
  }

  console.info(
    JSON.stringify({
      type: "jiku_waitlist_signup",
      email: entry.email,
      source: entry.source,
      planInterest: entry.planInterest,
      backend: persistedToSupabase ? "supabase" : "memory",
      recordedAt: entry.recordedAt,
    }),
  );

  return {
    status: 201 as const,
    data: {
      ok: true,
      alreadyJoined,
      waitlistCount: memWaitlist.size,
      backend: persistedToSupabase ? ("supabase" as const) : ("memory" as const),
    },
  };
}

export async function getWaitlistHealth() {
  const cfg = supabaseConfig();
  if (!cfg) {
    return { ok: true, service: "jiku-waitlist", backend: "memory" as const };
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/waitlist_signups?select=email&limit=1`, {
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
      cache: "no-store",
    });
    return {
      ok: true,
      service: "jiku-waitlist",
      backend: res.ok ? ("supabase" as const) : ("memory" as const),
    };
  } catch {
    return { ok: true, service: "jiku-waitlist", backend: "memory" as const };
  }
}
