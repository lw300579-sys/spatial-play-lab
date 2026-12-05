import { getFlagshipCaseStudy } from "@/data/case-studies";
import { TrackedLink } from "@/components/ui/tracked-link";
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
            you <span>move.</span>
          </h1>
          <p className="studio-description">
            Swing at a pitch, slip a punch, or replay a rally. I build camera-first games,
            training tools, and sports analysis for the browser.
          </p>
          <div className="studio-actions">
            <a href="#flagships" className="btn-primary">
              See selected work
            </a>
            <a href="#games" className="studio-text-link">
              Explore the products
            </a>
          </div>
        </div>
        <ProductViewer matchViews={matchViews} />
      </div>

      <div className="studio-index">
        <span>Product engineer · Applied computer vision &amp; game systems</span>
        <div className="studio-index-links">
          <a href="/evidence">Engineering evidence</a>
          <TrackedLink
            href="/ari-swerdlow-resume.pdf"
            download
            eventName="resume_download"
            eventTarget="hero"
          >
            Download résumé
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
