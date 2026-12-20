import { getFlagshipCaseStudy } from "@/data/case-studies";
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
