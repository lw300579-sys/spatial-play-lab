import type { Metadata } from "next";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteNav } from "@/components/ui/site-nav";
import {
  evidenceDownloads,
  evidenceUpdatedAt,
  goldenRallyStages,
  humanOutcomeGaps,
  publishedBenchmarks,
} from "@/data/evidence";

export const metadata: Metadata = {
  title: "Evidence ledger",
  description:
    "Dated engineering benchmarks, unmeasured human outcomes, device-test templates, and the Baseline OS golden-rally acceptance bar.",
  alternates: { canonical: "/evidence" },
};

export default function EvidencePage() {
  return (
    <>
      <SiteNav isHome={false} activePath="evidence" />
      <main className="min-h-screen">
        <section className="border-b border-[var(--rule)] py-12 sm:py-16">
          <div className="portfolio-container">
            <p className="eyebrow text-[var(--forest)]">
              Public evidence ledger · updated {evidenceUpdatedAt}
            </p>
            <h1 className="mt-3 max-w-4xl font-display text-[clamp(2.4rem,5.4vw,4.25rem)] font-bold leading-none tracking-[-0.035em]">
              Proof, gaps, and the next honest test.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[var(--ink-muted)]">
              See what was measured, how it was tested, and which questions still need a real device
              or a participant.
            </p>
          </div>
        </section>

        <section className="border-b border-[var(--rule)] py-12 sm:py-16">
          <div className="portfolio-container">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Dated engineering benchmarks
            </h2>

            <div className="mt-6 hidden overflow-x-auto rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] md:block">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="bg-[var(--stage)] text-[#f4f6ec]">
                  <tr>
                    {["Product", "Result", "Metric", "Date", "Method"].map((heading) => (
                      <th key={heading} className="px-4 py-3 font-mono text-xs uppercase tracking-wider">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {publishedBenchmarks.map((item) => (
                    <tr
                      key={`${item.product}-${item.metric}`}
                      className="border-t border-[var(--rule)] align-top"
                    >
                      <th scope="row" className="px-4 py-4 font-semibold text-[var(--ink)]">
                        {item.product}
                      </th>
                      <td className="px-4 py-4 font-display text-2xl font-bold tabular-nums text-[var(--forest)]">
                        {item.result}
                      </td>
                      <td className="px-4 py-4 text-[var(--ink)]">{item.metric}</td>
                      <td className="px-4 py-4 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {item.measuredAt}
                      </td>
                      <td className="max-w-sm px-4 py-4 text-[var(--ink-muted)]">{item.method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid gap-3 md:hidden" aria-label="Dated engineering benchmarks">
              {publishedBenchmarks.map((item) => (
                <article
                  key={`${item.product}-${item.metric}`}
                  className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--surface-raised)] p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-lg font-bold">{item.product}</h3>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--ink-subtle)]">
                      {item.measuredAt}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[var(--forest)]">
                    {item.result}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">{item.metric}</p>
                  <p className="mt-2.5 border-t border-[var(--rule)] pt-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {item.method}
                  </p>
                </article>
              ))}
            </div>

            <p className="mt-4 font-mono text-xs leading-relaxed text-[var(--ink-subtle)]">
              Boxing r23 was approved on iPhone. The current Boxing, Baseball, Tennis, and Slicer
              builds still need physical iPhone acceptance. ASL Hero still needs a camera test with a
              fluent signer.
            </p>
          </div>
        </section>

        <section className="border-b border-[var(--rule)] bg-[var(--paper-recessed)] py-12 sm:py-16">
          <div className="portfolio-container">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Human outcomes still to earn
            </h2>
            <div className="mt-6 grid gap-5 lg:grid-cols-3">
              {humanOutcomeGaps.map((gap) => (
                <article
                  key={gap.product}
                  className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-6"
                >
                  <p className="eyebrow text-[var(--terracotta)]">{gap.status}</p>
                  <h3 className="mt-2 font-display text-xl font-bold">{gap.product}</h3>
                  <p className="mt-2.5 font-medium text-[var(--ink)]">{gap.metric}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                    Next sample: {gap.nextSample}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[var(--rule)] bg-[var(--stage)] py-12 text-[#f4f6ec] sm:py-16">
          <div className="portfolio-container">
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              Baseline OS acceptance bar
            </p>
            <h2 className="mt-2 max-w-3xl font-display text-2xl font-bold sm:text-3xl">
              The golden rally is specified, not simulated.
            </h2>
            <div className="mt-7 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/15 bg-white/15 md:grid-cols-2 lg:grid-cols-3">
              {goldenRallyStages.map((stage) => (
                <article key={stage.step} className="bg-[var(--stage)] p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs tabular-nums text-[var(--volt)]">
                      {stage.step}
                    </span>
                    <span className="rounded-[var(--radius-control)] border border-white/25 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wide text-[#cfdcd3]">
                      {stage.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{stage.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#cfdcd3]">
                    {stage.requirement}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="portfolio-container">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Run the fieldwork
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-[var(--ink-muted)]">
              These blank, reusable templates make the next evidence sprint consistent. The Baseball
              record is machine-checkable, and every template keeps unobserved results pending
              instead of inventing a pass.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {evidenceDownloads.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  download
                  className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-5 text-[var(--ink)] no-underline transition-colors hover:border-[var(--forest)]"
                >
                  <h3 className="font-display text-lg font-bold text-[var(--forest)]">
                    {item.label} ↓
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
