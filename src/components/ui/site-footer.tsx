import Link from "next/link";
import { SITE } from "@/data/games";

export function SiteFooter({ showTopLink = false }: { showTopLink?: boolean }) {
  return (
    <footer className="border-t border-[var(--rule)] bg-[var(--stage)] px-4 py-10 text-[#f4f6ec]">
      <div className="portfolio-container flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-lg font-bold tracking-tight">{SITE.name}</p>
          <p className="mt-1 font-mono text-xs text-[#b7c7bd]">
            Browser AR &amp; applied computer vision · {new Date().getFullYear()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
          <Link
            href="/evidence"
            className="text-[#dce6df] underline underline-offset-4 hover:text-[var(--volt)]"
          >
            Evidence ledger
          </Link>
          <Link
            href="/resume"
            className="text-[#dce6df] underline underline-offset-4 hover:text-[var(--volt)]"
          >
            Résumé
          </Link>
          <Link
            href="/privacy"
            className="text-[#dce6df] underline underline-offset-4 hover:text-[var(--volt)]"
          >
            Privacy
          </Link>
          {showTopLink ? (
            <a href="#top" className="text-[var(--volt)] underline underline-offset-4">
              Back to top ↑
            </a>
          ) : (
            <Link href="/" className="text-[var(--volt)] underline underline-offset-4">
              Portfolio home →
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
