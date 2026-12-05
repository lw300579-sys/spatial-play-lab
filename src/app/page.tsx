import { Hero } from "@/components/hero/hero";
import { FlagshipShowcase } from "@/components/flagships/flagship-showcase";
import { GameMatrix } from "@/components/game-card/game-matrix";
import { Principles } from "@/components/craft/principles";
import { BioContact } from "@/components/bio/bio-contact";
import { SiteNav } from "@/components/ui/site-nav";
import { ScrollProgress } from "@/components/ui/scroll-progress";

export default function Home() {
  return (
    <>
      <a
        href="#flagships"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-[var(--radius-control)] focus:border focus:border-[var(--forest)] focus:bg-[var(--surface-raised)] focus:px-4 focus:py-2 focus:font-mono focus:text-sm"
      >
        Skip to selected work
      </a>
      <ScrollProgress />
      <SiteNav />
      <main className="flex-1">
        <Hero />
        <FlagshipShowcase />
        <GameMatrix />
        <Principles />
        <BioContact />
      </main>
    </>
  );
}
