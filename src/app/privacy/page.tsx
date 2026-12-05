import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteNav } from "@/components/ui/site-nav";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How the portfolio itself handles interaction events and how linked camera products are described.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteNav isHome={false} activePath="privacy" />
      <main className="min-h-screen py-12 sm:py-16">
        <article className="portfolio-container max-w-3xl">
          <Link href="/" className="studio-text-link">
            ← Back to portfolio
          </Link>
          <h1 className="mt-6 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold tracking-[-0.035em]">
            Privacy, in plain language.
          </h1>
          <div className="mt-8 space-y-8 text-base leading-relaxed text-[var(--ink-muted)]">
            <section>
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">This portfolio</h2>
              <p className="mt-2">
                The portfolio does not request camera or microphone access. It records a small
                allow-listed set of interaction events—such as opening a case study, a live product,
                the résumé, or contact—through a first-party endpoint. The event body contains the
                action name, a product label, the current path, and a timestamp. It does not add
                cookies, local-storage identifiers, advertising pixels, camera data, form contents,
                or user-agent fields.
              </p>
            </section>
            <section>
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Linked products</h2>
              <p className="mt-2">
                Camera permissions belong to the separately deployed products you choose to open.
                The portfolio lists each product’s processing details in its breakdown. ASL Hero
                can send derived hand and pose landmarks to a server for fallback recognition and
                capture telemetry.
              </p>
            </section>
            <section>
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Contact</h2>
              <p className="mt-2">
                Contact actions open your email client or copy the published email address. The site
                does not collect a message form or store message contents.
              </p>
            </section>
            <p className="rounded-[var(--radius-control)] border border-[var(--rule)] bg-[var(--paper-recessed)] p-4 font-mono text-xs text-[var(--ink-muted)]">
              Last updated December 1, 2026
            </p>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
