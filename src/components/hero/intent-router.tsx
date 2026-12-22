"use client";

import { useState } from "react";
import Link from "next/link";
import { AR_BASEBALL_URL, JIKU_BOXING_URL, JIKU_SPORTS_URL, JIKU_TENNIS_URL } from "@/data/games";
import { trackPortfolioEvent } from "@/lib/track-event";

type VisitorIntent = "phone" | "desktop" | "evaluate";

const INTENT_OPTIONS: readonly {
  id: VisitorIntent;
  label: string;
  summary: string;
  links: readonly {
    label: string;
    href: string;
    external?: boolean;
    targetId: string;
    primary?: boolean;
  }[];
}[] = [
  {
    id: "phone",
    label: "Play on phone (Camera)",
    summary: "90-second seeded daily challenges — scan a QR or open directly in mobile Safari.",
    links: [
      {
        label: "Jiku Sports (3-in-1 App)",
        href: JIKU_SPORTS_URL,
        external: true,
        targetId: "intent-jiku-sports",
        primary: true,
      },
      {
        label: "Boxing Daily 90s",
        href: `${JIKU_BOXING_URL}?mode=daily_gauntlet`,
        external: true,
        targetId: "intent-boxing-daily",
      },
      {
        label: "Tennis 7-Pt Blitz",
        href: `${JIKU_TENNIS_URL}?mode=gauntlet`,
        external: true,
        targetId: "intent-tennis-daily",
      },
      {
        label: "Baseball Daily Derby",
        href: `${AR_BASEBALL_URL}?mode=daily_derby`,
        external: true,
        targetId: "intent-baseball-daily",
      },
    ],
  },
  {
    id: "desktop",
    label: "Try right here (No camera)",
    summary: "Zero permissions needed — play immediately with mouse, trackpad, or keyboard.",
    links: [
      {
        label: "Test 1-Euro Contact Gate ↓",
        href: "#craft",
        targetId: "intent-movement-proof",
        primary: true,
      },
      {
        label: "Orbitap Daily Sprint",
        href: "https://arcadegame-kappa.vercel.app/?mode=daily",
        external: true,
        targetId: "intent-orbitap",
      },
      {
        label: "Jiku Boxing (Tap Mode)",
        href: JIKU_BOXING_URL,
        external: true,
        targetId: "intent-boxing-tap",
      },
    ],
  },
  {
    id: "evaluate",
    label: "Evaluate CV & Systems",
    summary: "Dated benchmarks, physical-device open gaps, architecture decisions, and résumé.",
    links: [
      {
        label: "Open Evidence Ledger",
        href: "/evidence",
        targetId: "intent-evidence",
        primary: true,
      },
      {
        label: "Baseline OS Architecture",
        href: "/work/baseline-os",
        targetId: "intent-baseline-os",
      },
      {
        label: "Web Résumé",
        href: "/resume",
        targetId: "intent-resume",
      },
    ],
  },
];

export function IntentRouter() {
  const [selected, setSelected] = useState<VisitorIntent | null>(null);
  const active = INTENT_OPTIONS.find((item) => item.id === selected) ?? null;

  function chooseIntent(id: VisitorIntent) {
    const next = selected === id ? null : id;
    setSelected(next);
    if (next) {
      trackPortfolioEvent("intent_selected", next);
    }
  }

  return (
    <div className="intent-router" aria-label="Choose your starting path">
      <p className="intent-router-label">Tailor your next step</p>
      <div className="intent-router-pills" role="group" aria-label="Visitor goal">
        {INTENT_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="intent-pill"
            aria-pressed={selected === option.id}
            onClick={() => chooseIntent(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {active && (
        <div className="intent-panel" role="region" aria-live="polite" aria-label={active.label}>
          <p className="intent-panel-summary">{active.summary}</p>
          <div className="intent-panel-links">
            {active.links.map((item) => {
              const cls = item.primary ? "intent-link intent-link-primary" : "intent-link";
              if (item.external) {
                return (
                  <a
                    key={item.targetId}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cls}
                    onClick={() => trackPortfolioEvent("live_product_open", item.targetId)}
                  >
                    {item.label} ↗
                  </a>
                );
              }
              if (item.href.startsWith("/")) {
                return (
                  <Link
                    key={item.targetId}
                    href={item.href}
                    className={cls}
                    onClick={() => trackPortfolioEvent("evidence_open", item.targetId)}
                  >
                    {item.label} →
                  </Link>
                );
              }
              return (
                <a
                  key={item.targetId}
                  href={item.href}
                  className={cls}
                  onClick={() => trackPortfolioEvent("intent_selected", item.targetId)}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
