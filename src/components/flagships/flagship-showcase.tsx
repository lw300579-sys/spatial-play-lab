import { BaselineWipeStage } from "@/components/baseline/baseline-wipe-stage";
import { CaptureStage } from "@/components/media/capture-stage";
import { HardwareCard } from "@/components/ui/hardware-sheen";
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
            const stills = capture ? capture.stills.slice(0, 2) : [caseStudy.preview];
            const isJiku = caseStudy.slug === "jiku";
            const isBaselineOs = caseStudy.slug === "baseline-os";

            return (
              <HardwareCard
                key={caseStudy.slug}
                className="flagship-article"
              >
                {isBaselineOs ? (
                  <BaselineWipeStage />
                ) : (
                  <CaptureStage
                    stills={stills}
                    sizes="(max-width: 700px) 78vw, 220px"
                    className={`flagship-stage flagship-stage-${caseStudy.slug}`}
                  />
                )}
                <div className="flagship-story">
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
                      Read case study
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
                        {isJiku ? "Play Boxing" : `Play ${caseStudy.title.replace(/^Jiku /, "")}`}
                      </TrackedLink>
                    )}
                  </div>
                </div>
              </HardwareCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
