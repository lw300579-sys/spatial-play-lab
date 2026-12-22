import { getFlagshipCaseStudy } from "@/data/case-studies";
import { JIKU_SPORTS_URL } from "@/data/games";
import { TrackedLink } from "@/components/ui/tracked-link";
import { IntentRouter } from "./intent-router";
import { ProductViewer } from "./product-viewer";

export function Hero() {
  const matchViews = getFlagshipCaseStudy("baseline-os")?.media ?? [];

  return (
    <section id="top" className="studio-hero">
      <div className="studio-hero-inner">
        <div className="studio-intro">
          <h1>
            I build software
            <br />
            you move.
          </h1>
          <p className="studio-description">
            Browser games, training tools, and match analysis driven by your phone camera. Swing at
            a pitch, slip a punch, or break down a rally.
          </p>
          <div className="studio-actions">
            <a href="#flagships" className="btn-primary">
              See selected work
            </a>
            <TrackedLink
              href={JIKU_SPORTS_URL}
              target="_blank"
              rel="noopener noreferrer"
              eventName="live_product_open"
              eventTarget="jiku-sports-hero"
              className="btn-secondary"
            >
              Play Jiku Sports (3-in-1) ↗
            </TrackedLink>
            <a href="#games" className="studio-text-link">
              All 8 products
            </a>
          </div>
          <IntentRouter />
        </div>
        <ProductViewer matchViews={matchViews} />
      </div>
    </section>
  );
}
