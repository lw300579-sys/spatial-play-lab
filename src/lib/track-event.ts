"use client";

export type PortfolioEventName =
  | "case_study_open"
  | "live_product_open"
  | "contact_intent"
  | "resume_download"
  | "evidence_open"
  | "reel_play"
  | "reel_chapter"
  | "qr_open"
  | "sandbox_complete"
  | "intent_selected"
  | "daily_seed_launch"
  | "ics_download";

export function trackPortfolioEvent(event: PortfolioEventName, target: string): void {
  if (typeof window === "undefined") return;
  const safeTarget = target.replace(/[^a-z0-9-]/gi, "-").slice(0, 80) || "unknown";
  const body = JSON.stringify({
    event,
    target: safeTarget,
    path: window.location.pathname,
  });

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
    return;
  }

  void fetch("/api/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
