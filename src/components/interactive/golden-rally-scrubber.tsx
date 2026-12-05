"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { licenseBadgeClass } from "@/components/baseline/baseline-badge";
import {
  BASELINE_WORKFLOW_STEPS,
  type BaselineScreenshotAsset,
} from "@/data/baseline-media";

export function GoldenRallyScrubber({
  steps = BASELINE_WORKFLOW_STEPS,
}: {
  steps?: readonly BaselineScreenshotAsset[];
}) {
  const scrubberId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const lightboxRef = useRef<HTMLDialogElement>(null);
  const inspectBtnRef = useRef<HTMLButtonElement>(null);
  const closeIconRef = useRef<HTMLButtonElement>(null);

  const activeStep = steps[activeIndex] ?? steps[0];

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxOpen) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => closeIconRef.current?.focus({ preventScroll: true }));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [lightboxOpen]);

  function handleLightboxClose() {
    setLightboxOpen(false);
    requestAnimationFrame(() => inspectBtnRef.current?.focus({ preventScroll: true }));
  }

  function stepModal(delta: number) {
    const total = steps.length;
    setActiveIndex((prev) => (prev + delta + total) % total);
  }

  if (!activeStep) return null;

  return (
    <section
      id="golden-rally"
      className="scroll-mt-28 border-b border-[var(--rule)] px-4 py-14 sm:px-6 sm:py-20"
      aria-labelledby="golden-rally-heading"
    >
      <div className="portfolio-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-[var(--forest)]">Baseline OS · End-to-end product workflow</p>
            <h2
              id="golden-rally-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Synchronized inspection timeline
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--forest)]/30 bg-[var(--forest-tint)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--forest)]">
            Tier 0 Observable &amp; Tier 1 Self-Supervised · Live Baseline OS captures
          </span>
        </div>

        <div className="interactive-panel mt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--paper-recessed)] px-4 py-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Workflow surface">
              {steps.map((step, idx) => (
                <button
                  key={step.id}
                  type="button"
                  className={activeIndex === idx ? "btn-primary" : "btn-secondary"}
                  style={{ minHeight: "40px", padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}
                  aria-pressed={activeIndex === idx}
                  onClick={() => setActiveIndex(idx)}
                >
                  {step.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                Step {activeStep.stepMeta?.stepCode ?? String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(steps.length).padStart(2, "0")}
              </span>
              <button
                ref={inspectBtnRef}
                type="button"
                className="btn-secondary"
                style={{ minHeight: "40px", padding: "0.3rem 0.75rem", fontSize: "0.78rem" }}
                onClick={() => setLightboxOpen(true)}
              >
                Inspect full screen
              </button>
            </div>
          </div>

          <div className="grid items-start gap-5 p-4 lg:grid-cols-[1.25fr_0.75fr] lg:p-5">
            <figure className="interactive-stage overflow-hidden p-3">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className={licenseBadgeClass(activeStep.license, "dark")}>
                  {activeStep.licenseLabel}
                </span>
                <span className="font-mono text-[0.72rem] text-[#c5d6cc]">
                  {activeStep.badge}
                </span>
              </div>
              <div
                className="relative w-full overflow-hidden rounded-[6px] border border-[var(--hairline-dark)] bg-[#08110d]"
                style={{ aspectRatio: activeStep.aspectRatio }}
              >
                <Image
                  key={activeStep.id}
                  src={activeStep.src}
                  alt={activeStep.alt}
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 92vw, 56vw"
                  className="object-contain"
                />
              </div>
              <figcaption className="mt-2.5 font-mono text-xs leading-relaxed text-[#d7e1e6]">
                {activeStep.caption}
              </figcaption>
            </figure>

            <div className="flex flex-col justify-between gap-4">
              <div>
                <label htmlFor={scrubberId} className="eyebrow block">
                  Scrub workflow checkpoint
                </label>
                <input
                  id={scrubberId}
                  aria-label="Scrub workflow checkpoint"
                  type="range"
                  min={0}
                  max={steps.length - 1}
                  step={1}
                  value={activeIndex}
                  onChange={(event) => setActiveIndex(Number(event.target.value))}
                  className="mt-2 w-full cursor-pointer accent-[var(--forest)]"
                />

                <div className="mt-3 grid gap-2">
                  {steps.map((item, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-pressed={active}
                        className={`flex items-start gap-3 rounded-[var(--radius-control)] border p-3 text-left transition-colors ${
                          active
                            ? "border-[var(--forest)] bg-[var(--forest-tint)]"
                            : "border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--rule-strong)]"
                        }`}
                      >
                        <span className="font-mono text-xs font-bold tabular-nums text-[var(--forest)]">
                          {item.stepMeta?.stepCode ?? String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[var(--ink)]">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-[var(--ink-muted)]">
                            {item.stepMeta?.question ?? item.detail}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-3.5">
                <p className="eyebrow">Verified surface detail</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {activeStep.detail}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <dialog
        ref={lightboxRef}
        className="portfolio-dialog portfolio-dialog-wide"
        aria-label={activeStep.title}
        onClose={handleLightboxClose}
        onClick={(event) => {
          if (event.target === lightboxRef.current) {
            lightboxRef.current.close();
          }
        }}
      >
        <div className="dialog-header">
          <div>
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              Baseline OS · {activeStep.licenseLabel} · {activeStep.badge}
            </p>
            <p className="mt-1 text-sm text-white/90">{activeStep.title}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="gameplay-toggle gameplay-toggle-secondary"
              style={{ minHeight: "44px", padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}
              onClick={() => stepModal(-1)}
            >
              ← Prev
            </button>
            <button
              type="button"
              className="gameplay-toggle gameplay-toggle-secondary"
              style={{ minHeight: "44px", padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}
              onClick={() => stepModal(1)}
            >
              Next →
            </button>
            <button
              ref={closeIconRef}
              type="button"
              className="dialog-close-icon"
              aria-label="Close full-screen inspection"
              onClick={() => lightboxRef.current?.close()}
            >
              ×
            </button>
          </div>
        </div>
        <div className="relative bg-[#0b1510] p-4">
          <div
            className="relative mx-auto w-full"
            style={{ aspectRatio: activeStep.aspectRatio, maxHeight: "72dvh" }}
          >
            <Image
              src={activeStep.src}
              alt={activeStep.alt}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
          <p className="mt-3 text-center font-mono text-xs leading-relaxed text-[#cfdcd3]">
            {activeStep.caption}
          </p>
        </div>
      </dialog>
    </section>
  );
}
