"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BASELINE_SURFACE_BENTO } from "@/data/baseline-media";
import { licenseBadgeClass } from "./baseline-badge";

export function BaselineSurfaceBento() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const closeIconRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastTriggerIndexRef = useRef<number | null>(null);

  const activeItem = selectedIndex !== null ? BASELINE_SURFACE_BENTO[selectedIndex] : null;

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (selectedIndex !== null) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => closeIconRef.current?.focus({ preventScroll: true }));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedIndex]);

  function openAt(index: number) {
    lastTriggerIndexRef.current = index;
    setSelectedIndex(index);
  }

  function handleDialogClose() {
    setSelectedIndex(null);
    const returnIdx = lastTriggerIndexRef.current;
    if (returnIdx !== null) {
      requestAnimationFrame(() => triggerRefs.current[returnIdx]?.focus({ preventScroll: true }));
    }
  }

  function stepSelection(delta: number) {
    if (selectedIndex === null) return;
    const total = BASELINE_SURFACE_BENTO.length;
    setSelectedIndex((selectedIndex + delta + total) % total);
  }

  return (
    <section
      id="platform-surfaces"
      className="scroll-mt-28 border-b border-[var(--rule)] bg-[var(--paper)] py-14 sm:py-20"
      aria-labelledby="platform-surfaces-heading"
    >
      <div className="portfolio-container">
        <div className="portfolio-section-heading">
          <div>
            <p className="eyebrow text-[var(--forest)]">
              Baseline OS · Retina UI &amp; comparison kit
            </p>
            <h2 id="platform-surfaces-heading" className="mt-2">
              Specialized surfaces &amp; before/after frames
            </h2>
          </div>
          <p>
            Every workspace tab, athlete roster, club edge hub, and 50/50 split banner—inspectable at full resolution.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BASELINE_SURFACE_BENTO.map((item, idx) => (
            <article key={item.id} className="baseline-bento-card">
              <button
                ref={(node) => {
                  triggerRefs.current[idx] = node;
                }}
                type="button"
                className="baseline-bento-trigger"
                onClick={() => openAt(idx)}
                aria-label={`Inspect ${item.title} full screen`}
              >
                <div className="baseline-bento-media">
                  <div
                    className="relative w-full overflow-hidden rounded-[var(--radius-control)] border border-[var(--hairline-dark)] bg-[#08110d]"
                    style={{ aspectRatio: "16/10" }}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 30vw"
                      className="object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4 text-left">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={licenseBadgeClass(item.license, "light")}>
                      {item.licenseLabel}
                    </span>
                    <span className="font-mono text-[0.7rem] text-[var(--ink-subtle)]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-bold leading-snug text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.detail}
                  </p>
                  <span className="mt-auto pt-3 font-mono text-xs font-semibold text-[var(--forest)]">
                    Inspect capture →
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>

      <dialog
        ref={lightboxRef}
        className="portfolio-dialog portfolio-dialog-wide"
        aria-label={activeItem?.title ?? "Baseline OS surface capture"}
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === lightboxRef.current) {
            lightboxRef.current.close();
          }
        }}
      >
        {activeItem && (
          <>
            <div className="dialog-header">
              <div>
                <p className="eyebrow" style={{ color: "var(--volt)" }}>
                  Baseline OS · {activeItem.licenseLabel} · {activeItem.badge}
                </p>
                <p className="mt-1 text-sm text-white/90">{activeItem.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="gameplay-toggle gameplay-toggle-secondary"
                  style={{ minHeight: "44px", padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}
                  onClick={() => stepSelection(-1)}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="gameplay-toggle gameplay-toggle-secondary"
                  style={{ minHeight: "44px", padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}
                  onClick={() => stepSelection(1)}
                >
                  Next →
                </button>
                <button
                  ref={closeIconRef}
                  type="button"
                  className="dialog-close-icon"
                  aria-label="Close surface capture"
                  onClick={() => lightboxRef.current?.close()}
                >
                  ×
                </button>
              </div>
            </div>
            <div className="bg-[#0b1510] p-4">
              <div
                className="relative mx-auto w-full"
                style={{ aspectRatio: activeItem.aspectRatio, maxHeight: "72dvh" }}
              >
                <Image
                  src={activeItem.src}
                  alt={activeItem.alt}
                  fill
                  sizes="92vw"
                  className="object-contain"
                />
              </div>
              <p className="mt-3 text-center font-mono text-xs leading-relaxed text-[#cfdcd3]">
                {activeItem.caption}
              </p>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
