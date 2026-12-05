import { BASELINE_VIDEOS, type BaselineVideoAsset } from "@/data/baseline-media";
import { licenseBadgeClass } from "./baseline-badge";

const PRIMARY_VIDEOS: readonly BaselineVideoAsset[] = [
  BASELINE_VIDEOS.productReel,
  BASELINE_VIDEOS.cc0Tracking1080p,
];

const CLAY_EXAMPLES: readonly BaselineVideoAsset[] = [
  BASELINE_VIDEOS.clayWipe,
  BASELINE_VIDEOS.clayFull,
];

function VideoDemoCard({
  video,
  loopVideo = true,
  compact = false,
}: {
  video: BaselineVideoAsset;
  loopVideo?: boolean;
  compact?: boolean;
}) {
  return (
    <article className="baseline-video-card">
      <div className="baseline-video-bezel w-full">
        <video
          src={video.src}
          poster={video.poster}
          controls
          muted
          playsInline
          loop={loopVideo}
          preload="metadata"
          aria-label={video.ariaLabel}
        />
      </div>

      <div className={compact ? "p-4" : "p-5"}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={licenseBadgeClass(video.license, "dark")}>
            {video.licenseLabel}
          </span>
          <span className="font-mono text-[0.72rem] tabular-nums text-[#c5d6cc]">
            {video.specs}
          </span>
        </div>

        <h3 className="mt-3 font-display text-xl font-bold text-[#f4f6ec]">
          {video.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#cfdcd3]">
          {video.description}
        </p>
      </div>
    </article>
  );
}

export function BaselineVideoShowcase() {
  return (
    <section
      id="baseline-demos"
      className="scroll-mt-28 border-b border-[var(--rule)] bg-[var(--stage)] py-14 text-[#f4f6ec] sm:py-20"
      aria-labelledby="baseline-demos-heading"
    >
      <div className="portfolio-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              Baseline OS · Video demonstrations
            </p>
            <h2
              id="baseline-demos-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Live CV tracking &amp; full platform demos
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#cfdcd3]">
            Muted H.264 streams with instant poster frames. CC0 hard-court clips anchor public demos;
            broadcast clay clips are marked as technical examples.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {PRIMARY_VIDEOS.map((video) => (
            <VideoDemoCard
              key={video.id}
              video={video}
              loopVideo={video.id !== "product-reel"}
            />
          ))}
        </div>

        <div className="mt-10 border-t border-white/15 pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              Technical product examples · Broadcast clay-court footage
            </p>
            <p className="font-mono text-xs text-[#c5d6cc]">
              Evaluation &amp; technical walkthrough clips (not CC0 commercial stock)
            </p>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {CLAY_EXAMPLES.map((video) => (
              <VideoDemoCard key={video.id} video={video} compact />
            ))}
          </div>
        </div>

        <aside
          className="mt-8 flex items-start gap-3 rounded-[var(--radius-bezel)] border border-[var(--terracotta)]/45 bg-[#191515] px-4 py-3.5 text-sm leading-relaxed text-[#f2dad5]"
          aria-label="Evidence and licensing boundary"
        >
          <span className="live-dot mt-1.5 shrink-0" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-white">Honest evidence &amp; licensing boundary:</strong>{" "}
            Court wireframe overlays and single-clip image-line registration describe image-space alignment on
            these recordings—not general tracking accuracy, automated line-calling precision, or calibrated SI speed.
            CC0 hard-court assets are cleared for public commercial surfaces; clay broadcast clips are shown strictly as technical product examples.
          </p>
        </aside>
      </div>
    </section>
  );
}
