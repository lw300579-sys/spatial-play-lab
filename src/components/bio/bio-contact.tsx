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
      <section id="contact" className="border-t border-[var(--rule)] py-16 sm:py-20">
        <div className="portfolio-container grid gap-10 sm:grid-cols-[1.15fr_0.85fr] sm:items-start">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              Work with me.
            </h2>
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-[var(--ink-muted)]">
              I&apos;m Ari Swerdlow. I design and build browser software around computer vision and
              real-time physics, focused on smooth performance on ordinary phones and sessions that
              start from a URL.
            </p>
            <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-[var(--ink-muted)]">
              Available for product engineering and applied computer vision roles. If you&apos;re
              building software that reads movement, video, or physical input, send a note.
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-[var(--rule)] pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <TrackedLink
                href={`mailto:${SITE.email}?subject=Product%20engineering%20conversation`}
                eventName="contact_intent"
                eventTarget="contact-email"
                className="btn-primary flex-1"
              >
                Email Ari
              </TrackedLink>
              <button
                type="button"
                onClick={() => copy(SITE.email)}
                aria-label={`Copy email ${SITE.email}`}
                className="btn-secondary"
              >
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            </div>
            <p className="font-mono text-xs text-[var(--ink-subtle)]">{SITE.email}</p>

            {copyError && (
              <p role="status" className="text-xs text-[var(--terracotta)]">
                Copy was blocked. Use {SITE.email} directly.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--rule)] pt-4 text-sm">
              <TrackedLink
                href="/ari-swerdlow-resume.pdf"
                download
                eventName="resume_download"
                eventTarget="contact"
                className="studio-text-link"
              >
                Résumé PDF ↓
              </TrackedLink>
              <Link href="/resume" className="studio-text-link">
                Web résumé
              </Link>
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
      </section>

      <SiteFooter showTopLink />
    </>
  );
}
