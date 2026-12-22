// AUTO-SYNCED FROM packages/habit-core/src/habitCore.ts — DO NOT EDIT DIRECTLY
// Re-run: node packages/habit-core/sync-to-apps.mjs

/**
 * @jiku/habit-core — Shared Behavioral Psychology & Retention Kernel
 *
 * Canonical source: packages/habit-core/src/habitCore.ts
 * Zero external dependencies. Works identically in browser (Vite/Next.js) and Node tests.
 *
 * Implements the 15 mechanisms from "The Hidden Psychology of Addictive Apps":
 * - Timezone-safe local calendar keys & daily edition countdowns (M04, M05)
 * - Decoupled Routine Floor streaks + Weekly Grace Shields + "Repair Yesterday" (M07, M14)
 * - Weekly-plan consistency streaks honoring planned rest days (M07, M14)
 * - RFC 5545 recurring .ics calendar reminder generator with deep links (M04)
 * - Safari-ITP-resistant IndexedDB mirror + portable JIKU1 export/import vault (M10)
 * - Compact deterministic challenge & tap-timestamp ghost URL codec (<150B) (M08)
 * - Verified shareOrCopy (never fakes "Copied!" on clipboard denial) (M08)
 * - Privacy-first local cohort retention & deterministic A/B bucketing SDK (M01, M13, M14)
 */

// ---------------------------------------------------------------------------
// 1. Timezone-Safe Local Dates & Midnight Countdown (Mechanisms 04, 05, 07)
// ---------------------------------------------------------------------------

/** Returns YYYY-MM-DD in the user's local timezone (never UTC-shifted mid-evening). */
export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Returns local YYYY-MM-DD shifted by `offsetDays` (e.g. -1 = yesterday, -2 = 2 days ago). */
export function localDateOffset(offsetDays: number, from: Date = new Date()): string {
  const copy = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  copy.setDate(copy.getDate() + offsetDays);
  return localDateKey(copy);
}

/** Parses YYYY-MM-DD as local midnight safely without UTC day-shift bugs. */
export function parseLocalDateKey(dateKey: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Calendar day difference between two YYYY-MM-DD keys (b - a). */
export function diffLocalDays(earlierKey: string, laterKey: string): number {
  const a = parseLocalDateKey(earlierKey);
  const b = parseLocalDateKey(laterKey);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

/** Milliseconds remaining until local midnight (next daily edition drop). */
export function msUntilLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

/** Formats milliseconds into HH:MM:SS tabular countdown string. */
export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSec % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

/** Deterministic daily edition number since an epoch date (default 2026-01-01). */
export function dailyEditionNumber(
  dateKey: string = localDateKey(),
  epochKey: string = "2026-01-01",
): number {
  return Math.max(1, diffLocalDays(epochKey, dateKey) + 1);
}

/** Deterministic fast PRNG (Mulberry32) seeded from any string (e.g. `slicer:2026-12-19`). */
export function createSeededRng(seedInput: string): () => number {
  let h = 1779033703 ^ seedInput.length;
  for (let i = 0; i < seedInput.length; i++) {
    h = Math.imul(h ^ seedInput.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let state = (Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// 2. Decoupled Routine Streak + Grace Shield + Repair Engine (M07, M14)
// ---------------------------------------------------------------------------

export interface RoutineStreakState {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  activeDates: string[]; // Recent YYYY-MM-DD keys (kept up to 90 days)
  graceShields: number; // 0..2 auto-earned shields
  lastShieldEarnedStreak: number;
  shieldSavedDate: string | null; // Non-null if a shield saved the user today
  repairEligibleDate: string | null; // Missed yesterday with 0 shields; 2nd session today restores streak
  repairPreviousStreak: number;
  sessionsToday: number;
  todayDate: string | null;
}

export interface RoutineStreakUpdate {
  state: RoutineStreakState;
  advancedToday: boolean;
  shieldConsumed: boolean;
  shieldEarned: boolean;
  repaired: boolean;
  missedDayReturn: boolean;
}

export function createInitialRoutineStreak(): RoutineStreakState {
  return {
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
    graceShields: 1, // Start every user with 1 protective grace shield
    lastShieldEarnedStreak: 0,
    shieldSavedDate: null,
    repairEligibleDate: null,
    repairPreviousStreak: 0,
    sessionsToday: 0,
    todayDate: null,
  };
}

/**
 * Records a completed Routine Floor action (win or loss, 60-90s minimum action).
 * Separates continuity from ambitious performance goals (Duolingo 2020 method).
 */
export function recordRoutineCompletion(
  prev: RoutineStreakState,
  today: string = localDateKey(),
  opts: { maxShields?: number; shieldEveryDays?: number } = {},
): RoutineStreakUpdate {
  const maxShields = opts.maxShields ?? 2;
  const shieldEveryDays = opts.shieldEveryDays ?? 5;

  const isSameDay = prev.todayDate === today;
  const sessionsToday = isSameDay ? prev.sessionsToday + 1 : 1;

  // Already credited today — check if this 2nd session completes a "Repair Yesterday" mission
  if (prev.lastActiveDate === today) {
    let repaired = false;
    let currentStreak = prev.currentStreak;
    let repairEligibleDate = prev.repairEligibleDate;
    let repairPreviousStreak = prev.repairPreviousStreak;

    if (repairEligibleDate === today && sessionsToday >= 2 && repairPreviousStreak > 0) {
      currentStreak = repairPreviousStreak + 1;
      repairEligibleDate = null;
      repairPreviousStreak = 0;
      repaired = true;
    }

    const bestStreak = Math.max(prev.bestStreak, currentStreak);
    return {
      state: {
        ...prev,
        currentStreak,
        bestStreak,
        sessionsToday,
        todayDate: today,
        repairEligibleDate,
        repairPreviousStreak,
      },
      advancedToday: false,
      shieldConsumed: false,
      shieldEarned: false,
      repaired,
      missedDayReturn: false,
    };
  }

  let currentStreak = 1;
  let graceShields = prev.graceShields;
  let shieldConsumed = false;
  let shieldSavedDate: string | null = null;
  let repairEligibleDate: string | null = null;
  let repairPreviousStreak = 0;
  let missedDayReturn = false;

  if (prev.lastActiveDate) {
    const gap = diffLocalDays(prev.lastActiveDate, today);
    if (gap === 1) {
      currentStreak = Math.max(1, prev.currentStreak) + 1;
    } else if (gap > 1) {
      missedDayReturn = true;
      const missedDays = gap - 1;
      if (missedDays <= graceShields && prev.currentStreak > 0) {
        graceShields -= missedDays;
        currentStreak = prev.currentStreak + 1;
        shieldConsumed = true;
        shieldSavedDate = today;
      } else if (missedDays === 1 && prev.currentStreak >= 2) {
        // Offer "Repair Yesterday" if they finish a 2nd routine session today
        currentStreak = 1;
        repairEligibleDate = today;
        repairPreviousStreak = prev.currentStreak;
      } else {
        currentStreak = 1;
      }
    }
  }

  let shieldEarned = false;
  let lastShieldEarnedStreak = prev.lastShieldEarnedStreak;
  if (
    currentStreak >= shieldEveryDays &&
    currentStreak % shieldEveryDays === 0 &&
    currentStreak > lastShieldEarnedStreak &&
    graceShields < maxShields
  ) {
    graceShields += 1;
    lastShieldEarnedStreak = currentStreak;
    shieldEarned = true;
  }

  const bestStreak = Math.max(prev.bestStreak, currentStreak);
  const activeSet = new Set(prev.activeDates);
  activeSet.add(today);
  const activeDates = Array.from(activeSet).sort().slice(-90);

  return {
    state: {
      currentStreak,
      bestStreak,
      lastActiveDate: today,
      activeDates,
      graceShields,
      lastShieldEarnedStreak,
      shieldSavedDate,
      repairEligibleDate,
      repairPreviousStreak,
      sessionsToday,
      todayDate: today,
    },
    advancedToday: true,
    shieldConsumed,
    shieldEarned,
    repaired: false,
    missedDayReturn,
  };
}

/** Returns a 7-day strip (Mon..Sun or rolling 7d) for visual continuity rendering. */
export interface StreakDayCell {
  dateKey: string;
  label: string;
  completed: boolean;
  isToday: boolean;
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export function getRecent7DayStrip(
  activeDates: readonly string[],
  now: Date = new Date(),
): StreakDayCell[] {
  const active = new Set(activeDates);
  const today = localDateKey(now);
  const cells: StreakDayCell[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const key = localDateOffset(offset, now);
    const parsed = parseLocalDateKey(key);
    const label = parsed ? DAY_LABELS[parsed.getDay()] : "?";
    cells.push({
      dateKey: key,
      label,
      completed: active.has(key),
      isToday: key === today,
    });
  }
  return cells;
}

/**
 * Computes Weekly Consistency Streak for training apps whose plans include rest days
 * (e.g. Mon/Wed/Fri weeklyGoal=3). Rest days never punish the athlete.
 */
export interface WeeklyConsistencySummary {
  weekStreak: number;
  bestWeekStreak: number;
  thisWeekCount: number;
  weeklyGoal: number;
  goalMetThisWeek: boolean;
  graceUsedThisWeek: boolean;
}

function getIsoWeekMonday(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return copy;
}

export function computeWeeklyConsistency(
  activeDates: readonly string[],
  weeklyGoal: number,
  now: Date = new Date(),
  allowOneGraceDayPerMonth: boolean = true,
): WeeklyConsistencySummary {
  const safeGoal = Math.max(1, Math.min(7, Math.round(weeklyGoal || 3)));
  const uniqueDates = Array.from(new Set(activeDates));
  const byWeek = new Map<string, number>();

  for (const key of uniqueDates) {
    const parsed = parseLocalDateKey(key);
    if (!parsed) continue;
    const monKey = localDateKey(getIsoWeekMonday(parsed));
    byWeek.set(monKey, (byWeek.get(monKey) ?? 0) + 1);
  }

  const thisMonday = getIsoWeekMonday(now);
  const thisMondayKey = localDateKey(thisMonday);
  const thisWeekCount = byWeek.get(thisMondayKey) ?? 0;
  const goalMetThisWeek = thisWeekCount >= safeGoal;

  // Walk backwards week by week
  let weekStreak = goalMetThisWeek ? 1 : 0;
  let graceUsed = false;
  let graceUsedThisWeek = false;

  for (let w = 1; w <= 52; w++) {
    const prevMon = new Date(thisMonday.getFullYear(), thisMonday.getMonth(), thisMonday.getDate() - w * 7);
    const count = byWeek.get(localDateKey(prevMon)) ?? 0;
    if (count >= safeGoal) {
      weekStreak += 1;
    } else if (allowOneGraceDayPerMonth && !graceUsed && safeGoal >= 2 && count >= safeGoal - 1) {
      graceUsed = true;
      if (w === 1) graceUsedThisWeek = true;
      weekStreak += 1;
    } else {
      break;
    }
  }

  // Compute historical best across recorded weeks
  const sortedWeeks = Array.from(byWeek.keys()).sort();
  let bestWeekStreak = weekStreak;
  let running = 0;
  let prevWeekKey: string | null = null;
  for (const wk of sortedWeeks) {
    const count = byWeek.get(wk) ?? 0;
    if (count >= safeGoal) {
      if (prevWeekKey && diffLocalDays(prevWeekKey, wk) === 7) {
        running += 1;
      } else {
        running = 1;
      }
      bestWeekStreak = Math.max(bestWeekStreak, running);
      prevWeekKey = wk;
    } else {
      running = 0;
      prevWeekKey = null;
    }
  }

  return {
    weekStreak,
    bestWeekStreak,
    thisWeekCount,
    weeklyGoal: safeGoal,
    goalMetThisWeek,
    graceUsedThisWeek,
  };
}

// ---------------------------------------------------------------------------
// 3. Universal .ics Recurring Calendar Habit Generator (Mechanism 04)
// ---------------------------------------------------------------------------

export interface HabitCalendarOptions {
  title: string;
  description: string;
  deepLinkUrl: string;
  hour?: number; // 0..23 local hour, default 18 (6pm)
  minute?: number; // 0..59, default 0
  durationMinutes?: number; // default 5
  byDays?: readonly ("MO" | "TU" | "WE" | "TH" | "FR" | "SA" | "SU")[]; // omit for DAILY
  startDate?: Date;
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function formatIcsLocalDateTime(date: Date): string {
  const y = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const mi = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");
  return `${y}${mo}${d}T${h}${mi}${s}`;
}

/** Builds a valid RFC 5545 .ics calendar file that fires reliably on iOS, macOS, and Android. */
export function buildHabitIcs(opts: HabitCalendarOptions): string {
  const base = opts.startDate ? new Date(opts.startDate) : new Date();
  const hour = Math.max(0, Math.min(23, opts.hour ?? 18));
  const minute = Math.max(0, Math.min(59, opts.minute ?? 0));
  const duration = Math.max(1, opts.durationMinutes ?? 5);

  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, minute, 0, 0);
  if (start.getTime() <= base.getTime()) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + duration * 60_000);
  const stamp = formatIcsLocalDateTime(base);
  const rrule =
    opts.byDays && opts.byDays.length > 0
      ? `RRULE:FREQ=WEEKLY;BYDAY=${opts.byDays.join(",")}`
      : "RRULE:FREQ=DAILY";
  const uid = `jiku-habit-${Math.abs(
    opts.title.split("").reduce((acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) | 0, 0),
  )}@jiku.app`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jiku Movement Suite//Habit Core//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatIcsLocalDateTime(start)}`,
    `DTEND:${formatIcsLocalDateTime(end)}`,
    rrule,
    `SUMMARY:${escapeIcsText(opts.title)}`,
    `DESCRIPTION:${escapeIcsText(`${opts.description}\n\nLaunch directly: ${opts.deepLinkUrl}`)}`,
    `URL:${opts.deepLinkUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT0M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(opts.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** Triggers a browser download of the generated .ics calendar habit file. */
export function downloadHabitIcs(opts: HabitCalendarOptions, filename = "jiku-habit.ics"): boolean {
  if (typeof document === "undefined" || typeof Blob === "undefined") return false;
  try {
    const ics = buildHabitIcs(opts);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// 4. Compact Challenge & Tap-Timestamp Ghost Codec (<150B) + Verified Share (M08)
// ---------------------------------------------------------------------------

function toBase64Url(input: string): string {
  if (typeof btoa === "function") {
    const bytes = new TextEncoder().encode(input);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }
  const Buf = (
    globalThis as {
      Buffer?: { from(s: string, enc: string): { toString(enc: string): string } };
    }
  ).Buffer;
  return Buf ? Buf.from(input, "utf8").toString("base64url") : input;
}

function fromBase64Url(encoded: string): string {
  const norm = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = norm + "=".repeat((4 - (norm.length % 4)) % 4);
  if (typeof atob === "function") {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  const Buf = (
    globalThis as {
      Buffer?: { from(s: string, enc: string): { toString(enc: string): string } };
    }
  ).Buffer;
  return Buf ? Buf.from(padded, "base64").toString("utf8") : encoded;
}

export interface CompactTapGhost {
  v: 2;
  seed: number;
  score: number;
  name?: string;
  /** Delta-encoded tap timestamps in 10ms ticks (e.g. 420ms -> 42). Keeps 60s runs <150 bytes! */
  dt: number[];
}

export function encodeTapGhost(payload: {
  seed: number;
  score: number;
  name?: string;
  tapTimesMs: readonly number[];
  maxTaps?: number;
}): string {
  const maxTaps = payload.maxTaps ?? 140;
  const clamped = payload.tapTimesMs.slice(0, maxTaps);
  const dt: number[] = [];
  let prevTick = 0;
  for (const ms of clamped) {
    const tick = Math.max(prevTick, Math.round(ms / 10));
    dt.push(tick - prevTick);
    prevTick = tick;
  }
  const compact: CompactTapGhost = {
    v: 2,
    seed: Math.round(payload.seed),
    score: Math.max(0, Math.round(payload.score)),
    ...(payload.name ? { name: payload.name.slice(0, 20) } : {}),
    dt,
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeTapGhost(token: string): {
  seed: number;
  score: number;
  name: string;
  tapTimesMs: number[];
} | null {
  try {
    const raw = JSON.parse(fromBase64Url(token)) as Partial<CompactTapGhost>;
    if (raw.v !== 2 || typeof raw.seed !== "number" || !Array.isArray(raw.dt)) return null;
    const tapTimesMs: number[] = [];
    let accTick = 0;
    for (const delta of raw.dt) {
      if (typeof delta !== "number" || delta < 0 || !Number.isFinite(delta)) continue;
      accTick += delta;
      tapTimesMs.push(accTick * 10);
    }
    return {
      seed: raw.seed,
      score: typeof raw.score === "number" ? raw.score : 0,
      name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Friend",
      tapTimesMs,
    };
  } catch {
    return null;
  }
}

export type ShareOutcome = "shared" | "copied" | "failed";

/** Uses native Web Share API when available, falling back to verified clipboard write (never lies on failure). */
export async function shareOrCopy(params: {
  title: string;
  text: string;
  url?: string;
}): Promise<ShareOutcome> {
  const fullText = params.url && !params.text.includes(params.url) ? `${params.text}\n${params.url}` : params.text;

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: params.title, text: params.text, url: params.url });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "failed";
      }
      // Fall through to clipboard
    }
  }

  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(fullText);
      return "copied";
    } catch {
      return "failed";
    }
  }

  return "failed";
}

// ---------------------------------------------------------------------------
// 5. Safari-Proof IndexedDB Ownership Vault & JIKU1 Export/Import (M10)
// ---------------------------------------------------------------------------

export interface PortableEnvelope<T = unknown> {
  format: "JIKU1";
  appId: string;
  exportedAt: string;
  data: T;
}

export function encodePortableBackup<T>(appId: string, data: T): string {
  const envelope: PortableEnvelope<T> = {
    format: "JIKU1",
    appId,
    exportedAt: new Date().toISOString(),
    data,
  };
  return `JIKU1:${toBase64Url(JSON.stringify(envelope))}`;
}

export function decodePortableBackup<T = unknown>(
  raw: string,
  expectedAppId?: string,
): PortableEnvelope<T> | null {
  try {
    const trimmed = raw.trim();
    const jsonStr = trimmed.startsWith("JIKU1:") ? fromBase64Url(trimmed.slice(6)) : trimmed;
    const parsed = JSON.parse(jsonStr) as Partial<PortableEnvelope<T>>;
    if (parsed.format !== "JIKU1" || typeof parsed.appId !== "string" || parsed.data === undefined) {
      return null;
    }
    if (expectedAppId && parsed.appId !== expectedAppId) return null;
    return parsed as PortableEnvelope<T>;
  } catch {
    return null;
  }
}

export function downloadJsonBackup(appId: string, data: unknown, dateKey: string = localDateKey()): boolean {
  if (typeof document === "undefined" || typeof Blob === "undefined") return false;
  try {
    const envelope: PortableEnvelope = {
      format: "JIKU1",
      appId,
      exportedAt: new Date().toISOString(),
      data,
    };
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${appId}-backup-${dateKey}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

/** Non-blocking IndexedDB mirror protecting user progress from iOS Safari 7-day ITP localStorage eviction. */
export async function mirrorToIndexedDb(dbName: string, key: string, value: unknown): Promise<boolean> {
  if (typeof indexedDB === "undefined") return false;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("vault")) {
          req.result.createObjectStore("vault");
        }
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction("vault", "readwrite");
          tx.objectStore("vault").put(value, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      };
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function readFromIndexedDb<T = unknown>(dbName: string, key: string): Promise<T | null> {
  if (typeof indexedDB === "undefined") return null;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("vault")) {
          req.result.createObjectStore("vault");
        }
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction("vault", "readonly");
          const getReq = tx.objectStore("vault").get(key);
          getReq.onsuccess = () => resolve((getReq.result as T | undefined) ?? null);
          getReq.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

// ---------------------------------------------------------------------------
// 6. Real Cohort Retention & Deterministic A/B Experiment SDK (M01, M13, M14)
// ---------------------------------------------------------------------------

export type RetentionBucket = "d0" | "d1" | "d2_3" | "d4_7" | "d8_14" | "d15_30" | "d31_plus";

export interface CohortProfile {
  anonId: string;
  firstSeenDay: string;
  lastSeenDay: string;
  sessionCount: number;
  coreActionCount: number;
  daysSinceInstall: number;
  retentionBucket: RetentionBucket;
  repeatCoreUser: boolean; // Mechanism 01: completed core action >= 2 times
}

export function bucketDaysSinceInstall(days: number): RetentionBucket {
  if (days <= 0) return "d0";
  if (days === 1) return "d1";
  if (days <= 3) return "d2_3";
  if (days <= 7) return "d4_7";
  if (days <= 14) return "d8_14";
  if (days <= 30) return "d15_30";
  return "d31_plus";
}

/** Deterministic 50/50 (or N-arm) A/B cohort assignment without cookies or external services. */
export function assignExperimentArm<T extends string>(
  anonId: string,
  experimentKey: string,
  arms: readonly T[],
): T {
  const input = `${anonId}:${experimentKey}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = (hash >>> 0) % Math.max(1, arms.length);
  return arms[idx];
}

export interface CohortEvent {
  appId: string;
  event: string;
  recordedAt: string;
  cohort: CohortProfile;
  props?: Record<string, string | number | boolean | null>;
}

const MAX_LOCAL_EVENTS = 250;

function generateAnonId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `jk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createCohortTracker(
  appId: string,
  options: {
    storage?: Pick<Storage, "getItem" | "setItem">;
    endpointUrl?: string;
    onEvent?: (event: CohortEvent) => void;
  } = {},
) {
  const storage =
    options.storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  const profileKey = `jiku:cohort:${appId}:v1`;
  const logKey = `jiku:cohort_events:${appId}:v1`;

  function loadProfile(now: Date = new Date()): CohortProfile {
    const today = localDateKey(now);
    let stored: Partial<CohortProfile> = {};
    if (storage) {
      try {
        const raw = storage.getItem(profileKey);
        if (raw) stored = JSON.parse(raw) as Partial<CohortProfile>;
      } catch {
        stored = {};
      }
    }
    const anonId = typeof stored.anonId === "string" && stored.anonId ? stored.anonId : generateAnonId();
    const firstSeenDay =
      typeof stored.firstSeenDay === "string" && parseLocalDateKey(stored.firstSeenDay)
        ? stored.firstSeenDay
        : today;
    const daysSinceInstall = Math.max(0, diffLocalDays(firstSeenDay, today));
    const coreActionCount = typeof stored.coreActionCount === "number" ? stored.coreActionCount : 0;
    const sessionCount = typeof stored.sessionCount === "number" ? stored.sessionCount : 0;
    return {
      anonId,
      firstSeenDay,
      lastSeenDay: typeof stored.lastSeenDay === "string" ? stored.lastSeenDay : today,
      sessionCount,
      coreActionCount,
      daysSinceInstall,
      retentionBucket: bucketDaysSinceInstall(daysSinceInstall),
      repeatCoreUser: coreActionCount >= 2,
    };
  }

  function saveProfile(profile: CohortProfile): void {
    if (!storage) return;
    try {
      storage.setItem(profileKey, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }

  function recordEvent(
    event: string,
    props?: Record<string, string | number | boolean | null>,
    opts: { incrementSession?: boolean; incrementCoreAction?: boolean; now?: Date } = {},
  ): CohortEvent {
    const now = opts.now ?? new Date();
    const today = localDateKey(now);
    const current = loadProfile(now);
    const nextCore = current.coreActionCount + (opts.incrementCoreAction ? 1 : 0);
    const nextSessions = current.sessionCount + (opts.incrementSession ? 1 : 0);
    const daysSinceInstall = Math.max(0, diffLocalDays(current.firstSeenDay, today));
    const updated: CohortProfile = {
      ...current,
      lastSeenDay: today,
      sessionCount: nextSessions,
      coreActionCount: nextCore,
      daysSinceInstall,
      retentionBucket: bucketDaysSinceInstall(daysSinceInstall),
      repeatCoreUser: nextCore >= 2,
    };
    saveProfile(updated);

    const entry: CohortEvent = {
      appId,
      event,
      recordedAt: now.toISOString(),
      cohort: updated,
      ...(props ? { props } : {}),
    };

    if (storage) {
      try {
        const raw = storage.getItem(logKey);
        const list = raw ? (JSON.parse(raw) as CohortEvent[]) : [];
        list.push(entry);
        storage.setItem(logKey, JSON.stringify(list.slice(-MAX_LOCAL_EVENTS)));
      } catch {
        // Ignore quota errors
      }
    }

    if (options.onEvent) {
      try {
        options.onEvent(entry);
      } catch {
        // Never break UX on telemetry error
      }
    }

    if (options.endpointUrl && typeof fetch === "function") {
      try {
        void fetch(options.endpointUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
          keepalive: true,
          credentials: "omit",
        }).catch(() => {
          // Ignore network telemetry errors
        });
      } catch {
        // Ignore telemetry errors
      }
    }

    return entry;
  }

  return {
    getProfile: (now?: Date) => loadProfile(now),
    trackSessionStart: (props?: Record<string, string | number | boolean | null>, now?: Date) =>
      recordEvent("session_start", props, { incrementSession: true, now }),
    trackCoreAction: (props?: Record<string, string | number | boolean | null>, now?: Date) =>
      recordEvent("core_action_complete", props, { incrementCoreAction: true, now }),
    track: (event: string, props?: Record<string, string | number | boolean | null>, now?: Date) =>
      recordEvent(event, props, { now }),
    getExperimentArm: <T extends string>(experimentKey: string, arms: readonly T[]) =>
      assignExperimentArm(loadProfile().anonId, experimentKey, arms),
  };
}

// ---------------------------------------------------------------------------
// 7. Live Cloud Endpoints, Real Daily Leaderboards, Jiku Passport & 9:16 Studio
// ---------------------------------------------------------------------------

export const DEFAULT_COHORT_ENDPOINT = "https://ari-swerdlow.vercel.app/api/cohort";
export const DEFAULT_LEADERBOARD_ENDPOINT = "https://ari-swerdlow.vercel.app/api/leaderboard";

export type JikuSportId = "boxing" | "tennis" | "baseball" | "fitness";

export const JIKU_SPORT_ORDER: readonly JikuSportId[] = [
  "boxing",
  "tennis",
  "baseball",
  "fitness",
];

export const JIKU_SPORT_SCORE_CAPS: Record<JikuSportId, number> = {
  boxing: 250_000,
  tennis: 500,
  baseball: 600,
  fitness: 1_000,
};

export interface LeaderboardEntry {
  rank: number;
  appId: string;
  dateKey: string;
  displayName: string;
  score: number;
  metricLabel: string;
  anonId?: string;
  verifiedSeed?: boolean;
  submittedAt: string;
}

export interface LeaderboardResponse {
  appId: string;
  dateKey: string;
  totalEntrants: number;
  entries: LeaderboardEntry[];
  source: "cloud" | "local-fallback";
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9 _.-]/g, "").trim().slice(0, 20);
  return cleaned || "Athlete";
}

export function isValidDailyScore(appId: string, score: number): boolean {
  if (typeof score !== "number" || !Number.isFinite(score) || score < 0) return false;
  const cap = (JIKU_SPORT_SCORE_CAPS as Record<string, number>)[appId] ?? 1_000_000;
  return score <= cap;
}

function localLeaderboardKey(appId: string, dateKey: string): string {
  return `jiku:lb_cache:${appId}:${dateKey}`;
}

export async function submitDailyLeaderboardScore(
  params: {
    appId: string;
    dateKey?: string;
    displayName: string;
    score: number;
    metricLabel: string;
    anonId?: string;
  },
  opts: {
    endpointUrl?: string;
    storage?: Pick<Storage, "getItem" | "setItem">;
  } = {},
): Promise<LeaderboardResponse> {
  const dateKey = params.dateKey ?? localDateKey();
  const safeName = sanitizeDisplayName(params.displayName);
  const safeScore = Math.round(params.score);
  if (!isValidDailyScore(params.appId, safeScore)) {
    throw new Error(`Score ${safeScore} is outside valid bounds for ${params.appId}`);
  }

  const endpoint = opts.endpointUrl ?? DEFAULT_LEADERBOARD_ENDPOINT;
  const storage =
    opts.storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);

  const localEntry: LeaderboardEntry = {
    rank: 1,
    appId: params.appId,
    dateKey,
    displayName: safeName,
    score: safeScore,
    metricLabel: params.metricLabel.slice(0, 32),
    anonId: params.anonId,
    verifiedSeed: true,
    submittedAt: new Date().toISOString(),
  };

  if (typeof fetch === "function") {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: params.appId,
          dateKey,
          displayName: safeName,
          score: safeScore,
          metricLabel: localEntry.metricLabel,
          anonId: params.anonId ?? "local",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as LeaderboardResponse;
        if (storage) {
          try {
            storage.setItem(localLeaderboardKey(params.appId, dateKey), JSON.stringify(data));
          } catch {
            // ignore quota
          }
        }
        return { ...data, source: "cloud" };
      }
    } catch {
      // fall through to offline cache
    }
  }

  // Offline / local fallback cache
  const existing = readLocalLeaderboard(params.appId, dateKey, storage);
  const merged = [...existing.entries, localEntry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  const fallback: LeaderboardResponse = {
    appId: params.appId,
    dateKey,
    totalEntrants: merged.length,
    entries: merged,
    source: "local-fallback",
  };
  if (storage) {
    try {
      storage.setItem(localLeaderboardKey(params.appId, dateKey), JSON.stringify(fallback));
    } catch {
      // ignore quota
    }
  }
  return fallback;
}

function readLocalLeaderboard(
  appId: string,
  dateKey: string,
  storage?: Pick<Storage, "getItem">,
): LeaderboardResponse {
  if (storage) {
    try {
      const raw = storage.getItem(localLeaderboardKey(appId, dateKey));
      if (raw) {
        const parsed = JSON.parse(raw) as LeaderboardResponse;
        if (Array.isArray(parsed.entries)) return { ...parsed, source: "local-fallback" };
      }
    } catch {
      // ignore parse errors
    }
  }
  return { appId, dateKey, totalEntrants: 0, entries: [], source: "local-fallback" };
}

export async function fetchDailyLeaderboard(
  appId: string,
  dateKey: string = localDateKey(),
  opts: {
    endpointUrl?: string;
    storage?: Pick<Storage, "getItem" | "setItem">;
  } = {},
): Promise<LeaderboardResponse> {
  const endpoint = opts.endpointUrl ?? DEFAULT_LEADERBOARD_ENDPOINT;
  const storage =
    opts.storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);

  if (typeof fetch === "function") {
    try {
      const url = `${endpoint}?appId=${encodeURIComponent(appId)}&dateKey=${encodeURIComponent(dateKey)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as LeaderboardResponse;
        if (storage) {
          try {
            storage.setItem(localLeaderboardKey(appId, dateKey), JSON.stringify(data));
          } catch {
            // ignore quota
          }
        }
        return { ...data, source: "cloud" };
      }
    } catch {
      // fall through to offline cache
    }
  }

  return readLocalLeaderboard(appId, dateKey, storage);
}

// ---------------------------------------------------------------------------
// Unified Jiku Movement Passport & Daily 3-Minute Kinetic Triathlon Ring
// ---------------------------------------------------------------------------

export interface JikuSportStats {
  sessionsCompleted: number;
  bestScore: number;
  bestLabel: string;
  lastCompletedDate: string | null;
}

export interface JikuPassportState {
  passportId: string;
  displayName: string;
  streak: RoutineStreakState;
  sports: Record<JikuSportId, JikuSportStats>;
  dailyCompletedByDate: Record<string, JikuSportId[]>;
  triathlonRingsClosed: number;
  proUnlocked: boolean;
  updatedAt: string;
}

export interface DailyTriathlonProgress {
  dateKey: string;
  edition: number;
  completedSports: JikuSportId[];
  completedCount: number;
  targetCount: number; // 3 of 4 sports closes the Daily Kinetic Ring
  ringClosed: boolean;
}

function emptySportStats(): JikuSportStats {
  return {
    sessionsCompleted: 0,
    bestScore: 0,
    bestLabel: "—",
    lastCompletedDate: null,
  };
}

export function createInitialJikuPassport(displayName = "Athlete"): JikuPassportState {
  return {
    passportId: generateAnonId(),
    displayName: sanitizeDisplayName(displayName),
    streak: createInitialRoutineStreak(),
    sports: {
      boxing: emptySportStats(),
      tennis: emptySportStats(),
      baseball: emptySportStats(),
      fitness: emptySportStats(),
    },
    dailyCompletedByDate: {},
    triathlonRingsClosed: 0,
    proUnlocked: false,
    updatedAt: new Date().toISOString(),
  };
}

export function getDailyTriathlonProgress(
  passport: JikuPassportState,
  dateKey: string = localDateKey(),
): DailyTriathlonProgress {
  const list = passport.dailyCompletedByDate[dateKey] ?? [];
  const unique = Array.from(new Set(list));
  return {
    dateKey,
    edition: dailyEditionNumber(dateKey),
    completedSports: unique,
    completedCount: unique.length,
    targetCount: 3,
    ringClosed: unique.length >= 3,
  };
}

export function recordPassportSportCompletion(
  prev: JikuPassportState,
  params: {
    sport: JikuSportId;
    score: number;
    metricLabel: string;
    dateKey?: string;
  },
): {
  passport: JikuPassportState;
  streakUpdate: RoutineStreakUpdate;
  triathlon: DailyTriathlonProgress;
  ringJustClosed: boolean;
} {
  const dateKey = params.dateKey ?? localDateKey();
  const prevTriathlon = getDailyTriathlonProgress(prev, dateKey);
  const completedSet = new Set<JikuSportId>(prevTriathlon.completedSports);
  completedSet.add(params.sport);
  const nextCompleted = Array.from(completedSet);
  const ringJustClosed = !prevTriathlon.ringClosed && nextCompleted.length >= 3;

  const streakUpdate = recordRoutineCompletion(prev.streak, dateKey);
  const prevSport = prev.sports[params.sport] ?? emptySportStats();
  const isNewBest = params.score > prevSport.bestScore;

  const dailyCompletedByDate: Record<string, JikuSportId[]> = {
    ...prev.dailyCompletedByDate,
    [dateKey]: nextCompleted,
  };

  // Prune to most recent 60 days for lean storage
  const sortedKeys = Object.keys(dailyCompletedByDate).sort();
  if (sortedKeys.length > 60) {
    for (const k of sortedKeys.slice(0, sortedKeys.length - 60)) {
      delete dailyCompletedByDate[k];
    }
  }

  const nextPassport: JikuPassportState = {
    ...prev,
    streak: streakUpdate.state,
    sports: {
      ...prev.sports,
      [params.sport]: {
        sessionsCompleted: prevSport.sessionsCompleted + 1,
        bestScore: isNewBest ? Math.round(params.score) : prevSport.bestScore,
        bestLabel: isNewBest ? params.metricLabel : prevSport.bestLabel,
        lastCompletedDate: dateKey,
      },
    },
    dailyCompletedByDate,
    triathlonRingsClosed: prev.triathlonRingsClosed + (ringJustClosed ? 1 : 0),
    updatedAt: new Date().toISOString(),
  };

  return {
    passport: nextPassport,
    streakUpdate,
    triathlon: getDailyTriathlonProgress(nextPassport, dateKey),
    ringJustClosed,
  };
}

/** Computes a balanced 0-99 Cross-Sport Athlete Index from real consistency, breadth, and volume. */
export function computeAthleteIndex(passport: JikuPassportState): number {
  const totalSessions = JIKU_SPORT_ORDER.reduce(
    (sum, s) => sum + (passport.sports[s]?.sessionsCompleted ?? 0),
    0,
  );
  const activeSports = JIKU_SPORT_ORDER.filter(
    (s) => (passport.sports[s]?.sessionsCompleted ?? 0) > 0,
  ).length;
  const consistencyScore = Math.min(35, passport.streak.currentStreak * 4);
  const breadthScore = activeSports * 7; // up to 28 for trying all 4 sports
  const volumeScore = Math.min(20, Math.round(Math.log2(totalSessions + 1) * 4));
  const ringBonus = Math.min(16, passport.triathlonRingsClosed * 4);
  return Math.max(0, Math.min(99, consistencyScore + breadthScore + volumeScore + ringBonus));
}

export function encodeJikuPassport(passport: JikuPassportState): string {
  return encodePortableBackup("jiku-passport", passport);
}

export function decodeJikuPassport(raw: string): JikuPassportState | null {
  const env = decodePortableBackup<JikuPassportState>(raw, "jiku-passport");
  if (!env || !env.data || typeof env.data.passportId !== "string") return null;
  return env.data;
}

// ---------------------------------------------------------------------------
// Two-Sided Async Revenge Challenge Codec (?revenge=...)
// ---------------------------------------------------------------------------

export interface RevengeChallengePayload {
  v: 1;
  appId: JikuSportId | string;
  dateKey: string;
  fromName: string;
  targetScore: number;
  metricLabel: string;
}

export function buildRevengeChallengeUrl(
  baseUrl: string,
  payload: Omit<RevengeChallengePayload, "v">,
): string {
  const full: RevengeChallengePayload = {
    v: 1,
    appId: payload.appId,
    dateKey: payload.dateKey,
    fromName: sanitizeDisplayName(payload.fromName),
    targetScore: Math.max(0, Math.round(payload.targetScore)),
    metricLabel: payload.metricLabel.slice(0, 32),
  };
  const token = toBase64Url(JSON.stringify(full));
  const sep = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${sep}revenge=${token}`;
}

export function parseRevengeChallenge(searchOrToken: string): RevengeChallengePayload | null {
  try {
    let token = searchOrToken.trim();
    if (token.startsWith("?") || token.includes("revenge=")) {
      const qs = token.startsWith("?") ? token : token.slice(token.indexOf("?"));
      const extracted = new URLSearchParams(qs).get("revenge");
      if (!extracted) return null;
      token = extracted;
    }
    const parsed = JSON.parse(fromBase64Url(token)) as Partial<RevengeChallengePayload>;
    if (
      parsed.v !== 1 ||
      typeof parsed.appId !== "string" ||
      typeof parsed.dateKey !== "string" ||
      typeof parsed.targetScore !== "number"
    ) {
      return null;
    }
    return {
      v: 1,
      appId: parsed.appId,
      dateKey: parsed.dateKey,
      fromName: sanitizeDisplayName(typeof parsed.fromName === "string" ? parsed.fromName : "Friend"),
      targetScore: Math.max(0, Math.round(parsed.targetScore)),
      metricLabel: typeof parsed.metricLabel === "string" ? parsed.metricLabel.slice(0, 32) : "",
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 9:16 (1080x1920) & 4:5 (1080x1350) Proof-Card Studio Renderer
// ---------------------------------------------------------------------------

export interface ProofCardOptions {
  aspect: "9:16" | "4:5";
  sportLabel: string;
  headlineValue: string;
  headlineUnit: string;
  subtitle: string;
  athleteName: string;
  streakDays: number;
  editionNumber: number;
  statPills: readonly { label: string; value: string }[];
  challengeUrl: string;
}

/** Renders a sharp Precision Sport-Science proof card PNG data URL directly on HTML5 Canvas. */
export function renderProofCardDataUrl(opts: ProofCardOptions): string | null {
  if (typeof document === "undefined") return null;
  try {
    const width = 1080;
    const isTall = opts.aspect === "9:16";
    const height = isTall ? 1920 : 1350;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Obsidian-pine optical stage background
    ctx.fillStyle = "#0e1a14";
    ctx.fillRect(0, 0, width, height);

    // Subtle telemetry grid lines
    ctx.strokeStyle = "rgba(200, 240, 106, 0.045)";
    ctx.lineWidth = 1.5;
    for (let gx = 90; gx < width; gx += 90) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 90; gy < height; gy += 90) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    // Radial Court-Volt optical glow behind hero metric
    const heroGlowY = isTall ? 690 : 495;
    const glow = ctx.createRadialGradient(width * 0.38, heroGlowY, 30, width * 0.38, heroGlowY, 520);
    glow.addColorStop(0, "rgba(200, 240, 106, 0.16)");
    glow.addColorStop(0.55, "rgba(200, 240, 106, 0.05)");
    glow.addColorStop(1, "rgba(14, 26, 20, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Outer hardware frame
    ctx.strokeStyle = "rgba(200, 240, 106, 0.28)";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    // Divider line
    const dividerY = isTall ? 1060 : 770;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, dividerY);
    ctx.lineTo(width - 92, dividerY);
    ctx.stroke();

    // Header badge text + top-right JK hardware mark
    ctx.fillStyle = "#c8f06a";
    ctx.font = "700 32px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`JIKU SPORTS  ·  ${opts.sportLabel.toUpperCase()}`, 96, 148);

    ctx.fillStyle = "#b7c7bd";
    ctx.font = "600 26px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`DAILY EDITION #${opts.editionNumber}  ·  ${opts.athleteName.toUpperCase()}`, 96, 198);

    const markX = width - 168;
    const markY = 104;
    ctx.fillStyle = "#c8f06a";
    ctx.beginPath();
    ctx.roundRect(markX, markY, 72, 72, 16);
    ctx.fill();
    ctx.fillStyle = "#101d17";
    ctx.font = "800 32px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("JK", markX + 36, markY + 47);
    ctx.textAlign = "left";

    // Hero metric + unit + subtitle pill
    const heroY = isTall ? 710 : 515;
    ctx.fillStyle = "#f6f7f5";
    ctx.font = "800 220px -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(opts.headlineValue, 96, heroY);

    ctx.fillStyle = "#c8f06a";
    ctx.font = "800 48px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(opts.headlineUnit.toUpperCase(), 96, heroY + 74);

    ctx.fillStyle = "#dce6df";
    ctx.font = "600 42px -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(opts.subtitle.slice(0, 42), 96, heroY + 148);

    // Full-width 3-column stat cards
    const pillsY = isTall ? 1150 : 835;
    const pillH = isTall ? 210 : 185;
    const pillGap = 24;
    const pillW = Math.floor((width - 192 - pillGap * 2) / 3);
    opts.statPills.slice(0, 3).forEach((pill, i) => {
      const x = 96 + i * (pillW + pillGap);
      ctx.fillStyle = "#15261e";
      ctx.beginPath();
      ctx.roundRect(x, pillsY, pillW, pillH, 18);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#9fb3a8";
      ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(pill.label.toUpperCase(), x + 28, pillsY + 62);

      ctx.fillStyle = "#f6f7f5";
      ctx.font = "800 68px -apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(pill.value, x + 28, pillsY + (isTall ? 154 : 138));
    });

    // Bottom challenge bar
    const barY = height - (isTall ? 270 : 215);
    ctx.fillStyle = "rgba(200, 240, 106, 0.08)";
    ctx.beginPath();
    ctx.roundRect(96, barY, width - 192, 152, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(200, 240, 106, 0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#c8f06a";
    ctx.font = "700 32px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`🔥 ${opts.streakDays}-DAY STREAK  ·  BEAT THIS RUN`, 132, barY + 64);

    ctx.fillStyle = "#f4f6ec";
    ctx.font = "600 28px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(opts.challengeUrl.replace(/^https?:\/\//, "").slice(0, 56), 132, barY + 112);

    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}
