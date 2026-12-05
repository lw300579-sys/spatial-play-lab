import Link from "next/link";
import { SiteNav } from "@/components/ui/site-nav";

export default function NotFound() {
  return (
    <>
      <SiteNav isHome={false} />
      <main className="flex min-h-[75vh] items-center py-16">
        <div className="portfolio-container grid w-full max-w-5xl gap-10 lg:grid-cols-[0.65fr_1.35fr] lg:items-center">
          <div className="relative mx-auto flex h-52 w-52 items-center justify-center rounded-[var(--radius-card)] border border-[var(--hairline-dark)] bg-[var(--stage)] text-[#f6f7f5] shadow-[var(--shadow-stage)] sm:h-64 sm:w-64">
            <span className="font-display text-7xl font-bold tabular-nums sm:text-8xl">404</span>
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-control)] border border-[var(--terracotta)]/40 bg-[#fdf2f0] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#7c2418]">
              tracking lost
            </span>
          </div>
          <div>
            <p className="eyebrow text-[var(--forest)]">Recoverable state</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-none tracking-[-0.035em] sm:text-6xl">
              This route left the frame.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--ink-muted)]">
              The page may have moved, but the portfolio is still running. Re-enter through
              selected work or inspect the evidence ledger.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/#flagships" className="btn-primary">
                See selected work
              </Link>
              <Link href="/evidence" className="btn-secondary">
                Open evidence ledger
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
