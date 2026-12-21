import type { JikuSportId } from "../lib/habitCore.ts";

export const ONBOARDING_STORAGE_KEY = "jiku_sports_onboarded_v1";

export type DailyGoalMode = "spark_90s" | "triathlon_3";

export interface OnboardingResult {
  sport: JikuSportId;
  goalMode: DailyGoalMode;
  displayName: string;
}

export function hasCompletedOnboarding(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

export function markOnboardingComplete(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
  } catch {
    // Safe ignore in restricted private browsing
  }
}

export function resetOnboarding(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  } catch {
    // Safe ignore
  }
}

export function buildXShareIntentUrl(text: string, url = "https://jiku-sports.vercel.app"): string {
  const params = new URLSearchParams({ text, url });
  return `https://x.com/intent/tweet?${params.toString()}`;
}

export function buildSportChallengeTweet(opts: {
  sportTitle: string;
  metricLabel: string;
  hasPersonalBest: boolean;
}): string {
  if (opts.hasPersonalBest) {
    return `Just dropped ${opts.metricLabel} in ${opts.sportTitle} using only my iPhone camera. No headset. No controllers. Think you can beat it?`;
  }
  return `My iPhone just turned into a Wii. 3 full AR sports (Boxing, Tennis, Baseball) right in Safari — zero downloads, zero controllers. Who's topping my Day-1 mark?`;
}
