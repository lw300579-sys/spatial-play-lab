export type WaitlistSource = "hub_footer" | "pro_card" | "portfolio" | "other";
export type WaitlistPlanInterest = "free_ios" | "annual" | "monthly";

const WAITLIST_ENDPOINT = "https://ari-swerdlow.vercel.app/api/waitlist";
const WAITLIST_STORAGE_KEY = "jiku:waitlist_joined:v1";
const WAITLIST_PROMPT_SEEN_KEY = "jiku:waitlist_prompt_seen:v1";

export function hasDismissedPostPlayPrompt(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(WAITLIST_PROMPT_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function markPostPlayPromptDismissed(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WAITLIST_PROMPT_SEEN_KEY, "1");
  } catch {
    // Ignore storage quota issues.
  }
}

export interface WaitlistJoinRecord {
  email: string;
  source: WaitlistSource;
  planInterest: WaitlistPlanInterest;
  joinedAt: string;
}

export interface WaitlistSubmitResult {
  ok: boolean;
  offlineSaved?: boolean;
  alreadyJoined?: boolean;
  error?: string;
}

export function getSavedWaitlistJoin(): WaitlistJoinRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(WAITLIST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WaitlistJoinRecord;
    return parsed && typeof parsed.email === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function saveWaitlistJoin(record: WaitlistJoinRecord): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota issues.
  }
}

export async function submitJikuWaitlist(input: {
  email: string;
  source: WaitlistSource;
  planInterest?: WaitlistPlanInterest;
  displayName?: string;
}): Promise<WaitlistSubmitResult> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const planInterest = input.planInterest ?? "free_ios";
  const record: WaitlistJoinRecord = {
    email,
    source: input.source,
    planInterest,
    joinedAt: new Date().toISOString(),
  };

  try {
    const response = await fetch(WAITLIST_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        source: input.source,
        planInterest,
        displayName: input.displayName,
      }),
    });

    if (response.ok) {
      const json = (await response.json()) as { alreadyJoined?: boolean };
      saveWaitlistJoin(record);
      return { ok: true, alreadyJoined: Boolean(json?.alreadyJoined) };
    }

    const errJson = (await response.json().catch(() => null)) as { error?: string } | null;
    if (response.status >= 400 && response.status < 500) {
      return { ok: false, error: errJson?.error ?? "Please enter a valid email address." };
    }
  } catch {
    // Network unreachable — fall through to local save so UX never dead-ends.
  }

  saveWaitlistJoin(record);
  return { ok: true, offlineSaved: true };
}
