import {
  computeAthleteIndex,
  createCohortTracker,
  createInitialJikuPassport,
  decodeJikuPassport,
  DEFAULT_COHORT_ENDPOINT,
  encodeJikuPassport,
  mirrorToIndexedDb,
  readFromIndexedDb,
  recordPassportSportCompletion,
  type JikuPassportState,
  type JikuSportId,
} from "./habitCore.ts";

const PASSPORT_KEY = "jiku:sports_passport:v1";
const IDB_NAME = "jiku_sports_vault";

export const PASSPORT_SYNC_ENDPOINT =
  "https://gmtywyfyzpkagsdpvepp.supabase.co/functions/v1/passport-sync";

export const jikuCohort = createCohortTracker("jiku-sports", {
  endpointUrl: DEFAULT_COHORT_ENDPOINT,
});

export interface PassportSyncPayload {
  passportId: string;
  displayName: string;
  currentStreak: number;
  bestStreak: number;
  graceShields: number;
  triathlonRingsClosed: number;
  athleteIndex: number;
  state: JikuPassportState;
}

export function buildPassportSyncPayload(passport: JikuPassportState): PassportSyncPayload {
  return {
    passportId: passport.passportId,
    displayName: passport.displayName,
    currentStreak: passport.streak.currentStreak,
    bestStreak: passport.streak.bestStreak,
    graceShields: passport.streak.graceShields,
    triathlonRingsClosed: passport.triathlonRingsClosed,
    athleteIndex: computeAthleteIndex(passport),
    state: passport,
  };
}

export function syncPassportToCloud(passport: JikuPassportState): void {
  if (typeof fetch === "undefined") return;
  try {
    void fetch(PASSPORT_SYNC_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPassportSyncPayload(passport)),
      keepalive: true,
    }).catch(() => {
      // Offline-first: silently defer when unreachable.
    });
  } catch {
    // Ignore sync errors so local saves never fail.
  }
}

export function loadPassport(): JikuPassportState {
  if (typeof window === "undefined") return createInitialJikuPassport();
  try {
    const raw = window.localStorage.getItem(PASSPORT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as JikuPassportState;
      if (parsed && typeof parsed.passportId === "string" && parsed.sports && parsed.streak) {
        return parsed;
      }
    }
  } catch {
    // fall through
  }
  return createInitialJikuPassport();
}

export function savePassport(
  passport: JikuPassportState,
  options: { syncCloud?: boolean } = {},
): void {
  const { syncCloud = true } = options;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PASSPORT_KEY, JSON.stringify(passport));
  } catch {
    // ignore quota
  }
  void mirrorToIndexedDb(IDB_NAME, PASSPORT_KEY, passport);
  if (syncCloud) {
    syncPassportToCloud(passport);
  }
}

function totalSessions(p: JikuPassportState): number {
  return Object.values(p.sports).reduce((sum, s) => sum + (s?.sessionsCompleted || 0), 0);
}

function isNewerPassport(candidate: JikuPassportState, current: JikuPassportState): boolean {
  if (candidate.triathlonRingsClosed > current.triathlonRingsClosed) return true;
  if (totalSessions(candidate) > totalSessions(current)) return true;
  const candTs = Date.parse(candidate.updatedAt || "");
  const currTs = Date.parse(current.updatedAt || "");
  if (Number.isFinite(candTs) && (!Number.isFinite(currTs) || candTs > currTs)) return true;
  return false;
}

export async function hydratePassportFromVault(): Promise<JikuPassportState | null> {
  const localCurrent = loadPassport();
  let best: JikuPassportState = localCurrent;
  let restored = false;

  const fromIdb = await readFromIndexedDb<JikuPassportState>(IDB_NAME, PASSPORT_KEY);
  if (fromIdb && typeof fromIdb.passportId === "string" && fromIdb.sports && fromIdb.streak) {
    if (isNewerPassport(fromIdb, best)) {
      best = fromIdb;
      restored = true;
    }
  }

  if (typeof fetch !== "undefined" && best.passportId) {
    try {
      const res = await fetch(
        `${PASSPORT_SYNC_ENDPOINT}?passportId=${encodeURIComponent(best.passportId)}`,
      );
      if (res.ok) {
        const json = (await res.json()) as { passport?: JikuPassportState | null };
        const cloud = json?.passport;
        if (cloud && typeof cloud.passportId === "string" && cloud.sports && cloud.streak) {
          if (isNewerPassport(cloud, best)) {
            best = cloud;
            restored = true;
          }
        }
      }
    } catch {
      // Offline-first: ignore cloud hydration errors.
    }
  }

  if (restored) {
    savePassport(best, { syncCloud: false });
    return best;
  }
  return null;
}

export function completeSportSession(
  current: JikuPassportState,
  sport: JikuSportId,
  score: number,
  metricLabel: string,
) {
  const result = recordPassportSportCompletion(current, { sport, score, metricLabel });
  savePassport(result.passport);
  jikuCohort.trackCoreAction({ sport, score, ring_closed: result.triathlon.ringClosed });
  return result;
}

export function exportPassportCode(passport: JikuPassportState): string {
  return encodeJikuPassport(passport);
}

export function importPassportCode(raw: string): JikuPassportState | null {
  const decoded = decodeJikuPassport(raw);
  if (!decoded) return null;
  savePassport(decoded);
  return decoded;
}
