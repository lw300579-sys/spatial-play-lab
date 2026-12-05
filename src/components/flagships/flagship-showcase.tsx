import { BaselineWipeStage } from "@/components/baseline/baseline-wipe-stage";
import { CaptureStage } from "@/components/media/capture-stage";
import { TrackedLink } from "@/components/ui/tracked-link";
import { flagshipCaseStudies } from "@/data/case-studies";
import { getFlagshipGameplay } from "@/data/gameplay";
import { JIKU_BOXING_URL } from "@/data/games";

export function FlagshipShowcase() {
  return (
    <section id="flagships" className="selected-work" tabIndex={-1} aria-labelledby="selected-heading">
      <div className="portfolio-container">
        <div className="portfolio-section-heading">
          <h2 id="selected-heading">Selected work</h2>
          <p>Four flagship builds, from the first punch and rally to grounded film telemetry.</p>
        </div>

        <div className="flagship-grid">
          {flagshipCaseStudies.map((caseStudy) => {
            const capture = getFlagshipGameplay(caseStudy.slug);
            const stills = capture?.stills ?? [caseStudy.preview];
            const isJiku = caseStudy.slug === "jiku";
            const isBaselineOs = caseStudy.slug === "baseline-os";

            return (
              <article
                key={caseStudy.slug}
                className={`flagship-article ${capture ? "" : "flagship-article-wide"}`}
              >
                {isBaselineOs ? (
                  <BaselineWipeStage />
                ) : (
                  <CaptureStage
                    stills={stills}
                    sizes={capture ? "(max-width: 700px) 78vw, 220px" : "(max-width: 960px) 92vw, 620px"}
                    className={`flagship-stage flagship-stage-${caseStudy.slug}`}
                  />
                )}
                <div className="flagship-story">
                  <p className="eyebrow">
                    {capture?.capture ?? "Spatial Sports OS · Film-anchored telemetry"}
                  </p>
                  <h3>{caseStudy.title}</h3>
                  <p className="flagship-decision">{caseStudy.leadDecision.title}</p>
                  <p className="flagship-explanation">{caseStudy.leadDecision.explanation}</p>

                  <div className="flagship-actions">
                    <TrackedLink
                      href={`/work/${caseStudy.slug}`}
                      eventName="case_study_open"
                      eventTarget={caseStudy.slug}
                      className="btn-primary"
                      aria-label={`Read the case study for ${caseStudy.title}`}
                    >
                      Read the case study
                    </TrackedLink>
                    {caseStudy.liveUrl && (
                      <TrackedLink
                        href={isJiku ? JIKU_BOXING_URL : caseStudy.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        eventName="live_product_open"
                        eventTarget={isJiku ? "jiku-boxing" : caseStudy.productId}
                        className="studio-text-link"
                      >
                        {isJiku ? "Play Boxing" : `Play ${caseStudy.title}`}
                      </TrackedLink>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
