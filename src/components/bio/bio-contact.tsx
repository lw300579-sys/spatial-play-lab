"use client";

import Link from "next/link";
import { SITE } from "@/data/games";
import { useCopyToClipboard } from "@/hooks/use-copy";
import { SiteFooter } from "@/components/ui/site-footer";
import { TrackedLink } from "@/components/ui/tracked-link";

export function BioContact() {
  const { copied, copyError, copy } = useCopyToClipboard();

  return (
    <>
      <section id="contact" className="py-14 sm:py-20">
        <div className="portfolio-container">
          <div className="grid gap-8 rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-subtle)] sm:grid-cols-[1.2fr_0.8fr] sm:p-10">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
                Work with me.
              </h2>
              <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[var(--ink-muted)]">
                Hi, I&apos;m Ari Swerdlow. I build interactive systems where movement is the input
                device: browser AR tennis, on-device boxing engines, ASL trainers checked by hand
                landmarks, pickleball coaching from court video, and broadcast sports analytics that
                never ask an athlete to wear a sensor.
              </p>
              <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-[var(--ink-muted)]">
                The craft sits between computer vision, game feel, and accessible web technology. I
                care about mid-range phones, honest frame budgets, and sessions that start from a
                URL. Available for product engineering and applied computer vision roles.
              </p>
            </div>

            <div className="flex flex-col justify-center gap-3 border-t border-[var(--rule)] pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Direct contact
              </p>

              <div className="flex flex-wrap gap-2">
                <TrackedLink
                  href={`mailto:${SITE.email}?subject=Product%20engineering%20conversation`}
                  eventName="contact_intent"
                  eventTarget="contact-email"
                  className="btn-primary flex-1"
                >
                  Send an email
                </TrackedLink>
                <button
                  type="button"
                  onClick={() => copy(SITE.email)}
                  aria-label={`Copy email ${SITE.email}`}
                  className="btn-secondary"
                >
                  {copied ? "Copied ✓" : "Copy address"}
                </button>
              </div>
              <p className="font-mono text-xs text-[var(--ink-subtle)]">{SITE.email}</p>

              {copyError && (
                <p role="status" className="text-xs text-[var(--terracotta)]">
                  Copy was blocked. Use {SITE.email} directly.
                </p>
              )}

              <div className="mt-2 border-t border-[var(--rule)] pt-3">
                <p className="eyebrow mb-2">Résumé</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <TrackedLink
                    href="/ari-swerdlow-resume.pdf"
                    download
                    eventName="resume_download"
                    eventTarget="contact"
                    className="btn-secondary w-full"
                  >
                    Download PDF
                  </TrackedLink>
                  <Link href="/resume" className="btn-secondary w-full">
                    Read HTML
                  </Link>
                </div>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-4 border-t border-[var(--rule)] pt-3 font-mono text-xs">
                {SITE.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-text-link"
                  >
                    {s.label === "X" ? "X / Twitter" : s.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter showTopLink />
    </>
  );
}
