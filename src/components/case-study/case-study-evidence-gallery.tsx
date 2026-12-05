import { CaptureStage } from "@/components/media/capture-stage";
import type { FlagshipCaseStudy, FlagshipSlug } from "@/data/case-studies";

const galleryTitles: Record<FlagshipSlug, { title: string; description: string }> = {
  jiku: {
    title: "Inside the ring",
    description:
      "Live punch contact and slip-to-counter sequences captured on iPhone in the standalone boxing experience.",
  },
  "jiku-tennis": {
    title: "On the court",
    description:
      "Locked 60/60 FPS mobile rally telemetry with surface-specific Clay, Grass, and Hard bounces and signed down-the-line steering.",
  },
  "jiku-baseball": {
    title: "An at-bat in three frames",
    description:
      "An iPhone gameplay sequence shows the ready stance, a 426-foot home run with the player visible in the corner camera, and the two-run base-running follow-through.",
  },
  "baseline-os": {
    title: "Inside the analysis workspace",
    description:
      "Three prototype views link the tactical question to the reconstructed court and ball trajectory.",
  },
};

export function CaseStudyEvidenceGallery({ caseStudy }: { caseStudy: FlagshipCaseStudy }) {
  const { title, description } = galleryTitles[caseStudy.slug];
  const isLandscape = caseStudy.slug === "baseline-os";

  return (
    <section className="case-media" aria-labelledby="case-media-title">
      <div className="portfolio-container">
        <div className="portfolio-section-heading">
          <h2 id="case-media-title">{title}</h2>
          <p>{description}</p>
        </div>
        <CaptureStage
          stills={caseStudy.media}
          sizes={isLandscape ? "(max-width: 700px) 92vw, 30vw" : "(max-width: 700px) 78vw, 220px"}
          className={`case-media-stage ${isLandscape ? "case-media-landscape" : ""}`}
        />
      </div>
    </section>
  );
}
