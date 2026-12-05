"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { GameplayReel } from "./gameplay-reel";
import { TrackedLink } from "@/components/ui/tracked-link";
import type { CaptureStill } from "@/components/media/capture-stage";
import { BASELINE_SCREENSHOTS, BASELINE_VIDEOS } from "@/data/baseline-media";
import { gameplay } from "@/data/gameplay";
import { AR_BASEBALL_URL, JIKU_BOXING_URL, JIKU_TENNIS_URL } from "@/data/games";

type ViewerProduct =
  | {
      title: string;
      slug: "jiku" | "jiku-baseball";
      capture: (typeof gameplay)["boxing"] | (typeof gameplay)["baseball"];
      playUrl: string;
      action: string;
    }
  | {
      title: string;
      slug: "jiku-tennis";
      capture: null;
      still: {
        src: string;
        alt: string;
        badge: string;
        caption: string;
        description: string;
      };
      playUrl: string;
      action: string;
    }
  | {
      title: string;
      slug: "baseline-os";
      capture: null;
      still: null;
      playUrl: null;
      action: null;
    };

const products: readonly ViewerProduct[] = [
  { title: "Jiku Boxing", capture: gameplay.boxing, slug: "jiku", playUrl: JIKU_BOXING_URL, action: "Play Boxing" },
  {
    title: "Jiku Tennis",
    capture: null,
    still: {
      src: "/captures/tennis-court.webp",
      alt: "Jiku Tennis on iPhone showing the player swinging in the lower-left camera preview as a 56 mph drop shot scores GREAT! +100 against Rook.",
      badge: "60/60 FPS · 17.0ms p95 · 0 hitches",
      caption: "iPhone hardware telemetry · 166/166 automated tests",
      description:
        "Surface-differentiated Paris Clay, London Grass, and Flushing Hard bounces, signed down-the-line timing steer, and Boss Matt's 4-shot adaptive AI.",
    },
    slug: "jiku-tennis",
    playUrl: JIKU_TENNIS_URL,
    action: "Play Tennis",
  },
  { title: "Jiku Baseball", capture: gameplay.baseball, slug: "jiku-baseball", playUrl: AR_BASEBALL_URL, action: "Play Jiku Baseball" },
  { title: "Baseline OS", capture: null, still: null, slug: "baseline-os", playUrl: null, action: null },
];

type MatchMode =
  | {
      kind: "video";
      id: string;
      pillLabel: string;
      licenseLabel: string;
      caption: string;
      video: (typeof BASELINE_VIDEOS)["cc0Wipe"] | (typeof BASELINE_VIDEOS)["productReel"];
      ambient: boolean;
    }
  | {
      kind: "image";
      id: string;
      pillLabel: string;
      licenseLabel: string;
      caption: string;
      image: (typeof BASELINE_SCREENSHOTS)["cc0Workspace"];
    };

const MATCH_MODES: readonly MatchMode[] = [
  {
    kind: "video",
    id: "cc0-wipe",
    pillLabel: "Before / After (CC0)",
    licenseLabel: "CC0 Public Domain",
    caption: "CC0 hard-court wipe: raw footage → ITF court wireframe, ball trail, pose skeletons & Court Radar",
    video: BASELINE_VIDEOS.cc0Wipe,
    ambient: true,
  },
  {
    kind: "image",
    id: "cc0-workspace",
    pillLabel: "Workspace (CC0)",
    licenseLabel: "CC0 Public Domain",
    caption: "60 fps CC0 hard-court workspace with Synced Frame Clock & Epistemic Gate",
    image: BASELINE_SCREENSHOTS.cc0Workspace,
  },
  {
    kind: "video",
    id: "product-reel",
    pillLabel: "Product Reel",
    licenseLabel: "Technical example · 25s",
    caption: "Technical example · 25.4s Baseline OS walkthrough (CV, Parquet, SQL, Provenance & Club Edge)",
    video: BASELINE_VIDEOS.productReel,
    ambient: false,
  },
];

export function ProductViewer({ matchViews = [] }: { matchViews?: readonly CaptureStill[] }) {
  void matchViews;
  const [selected, setSelected] = useState(0);
  const [matchIndex, setMatchIndex] = useState(0);
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [userPausedAmbient, setUserPausedAmbient] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const stageVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const inspectBtnRef = useRef<HTMLButtonElement>(null);
  const closeIconRef = useRef<HTMLButtonElement>(null);

  const product = products[selected];
  const activeMode = MATCH_MODES[matchIndex] ?? MATCH_MODES[0];

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setPrefersReducedMotion(mediaQuery.matches);
      if (mediaQuery.matches && stageVideoRef.current && !stageVideoRef.current.paused) {
        stageVideoRef.current.pause();
        setAmbientPlaying(false);
      }
    };
    syncMotion();
    mediaQuery.addEventListener("change", syncMotion);
    return () => mediaQuery.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const video = stageVideoRef.current;
    if (product.slug !== "baseline-os" || activeMode.kind !== "video" || !activeMode.ambient || !video) {
      return;
    }
    if (prefersReducedMotion || userPausedAmbient || lightboxOpen) {
      if (!video.paused) video.pause();
      return;
    }
    void video.play().catch(() => {});
  }, [product.slug, activeMode, lightboxOpen, prefersReducedMotion, userPausedAmbient]);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxOpen) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => closeIconRef.current?.focus({ preventScroll: true }));
    } else if (dialog.open) {
      modalVideoRef.current?.pause();
      dialog.close();
    }
  }, [lightboxOpen]);

  function handleLightboxClose() {
    modalVideoRef.current?.pause();
    setLightboxOpen(false);
    requestAnimationFrame(() => inspectBtnRef.current?.focus({ preventScroll: true }));
  }

  function handleAmbientToggle() {
    const video = stageVideoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPausedAmbient(false);
      void video.play().catch(() => {});
    } else {
      setUserPausedAmbient(true);
      video.pause();
    }
  }

  return (
    <div className="product-viewer">
      <div className="viewer-tabs" role="group" aria-label="Featured projects">
        <div
          className="viewer-tab-indicator"
          style={{ transform: `translateX(calc(${selected} * (100% + 4px)))` }}
          aria-hidden="true"
        />
        {products.map((item, index) => (
          <button
            key={item.slug}
            type="button"
            aria-pressed={selected === index}
            aria-controls="hero-product"
            onClick={() => setSelected(index)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div id="hero-product" className="viewer-content">
        {product.capture ? (
          <GameplayReel key={product.slug} game={product.capture} priority={selected === 0} />
        ) : product.still ? (
          <div className="gameplay-reel">
            <div className="gameplay-bezel">
              <div className="gameplay-frame">
                <Image
                  src={product.still.src}
                  alt={product.still.alt}
                  fill
                  sizes="(max-width: 700px) 42vw, 220px"
                  className="object-contain"
                />
              </div>
            </div>
            <div className="gameplay-notes">
              <p className="gameplay-capture tabular-nums">
                <span className="live-dot" aria-hidden="true" />
                <span>{product.still.badge}</span>
              </p>
              <p className="gameplay-description">{product.still.description}</p>
              <p className="font-mono text-xs text-white/75">{product.still.caption}</p>
              <div className="gameplay-actions">
                <TrackedLink
                  href="/work/jiku-tennis"
                  eventName="case_study_open"
                  eventTarget="jiku-tennis"
                  className="gameplay-toggle"
                >
                  Inspect Tennis architecture →
                </TrackedLink>
              </div>
            </div>
          </div>
        ) : (
          <figure className="viewer-match">
            <div className="viewer-match-bar">
              <div className="viewer-match-pills" role="group" aria-label="Analysis views">
                {MATCH_MODES.map((mode, idx) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={matchIndex === idx}
                    onClick={() => setMatchIndex(idx)}
                  >
                    {mode.pillLabel}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeMode.kind === "video" && activeMode.ambient && (
                  <button
                    type="button"
                    className="gameplay-toggle gameplay-toggle-secondary"
                    style={{ minHeight: "40px", padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
                    aria-pressed={ambientPlaying}
                    onClick={handleAmbientToggle}
                  >
                    {ambientPlaying ? "Pause" : "Play"}
                  </button>
                )}
                <button
                  ref={inspectBtnRef}
                  type="button"
                  className="gameplay-toggle gameplay-toggle-secondary"
                  style={{ minHeight: "40px", padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
                  onClick={() => setLightboxOpen(true)}
                >
                  Inspect full screen
                </button>
              </div>
            </div>

            <div className="viewer-match-frame">
              {activeMode.kind === "video" ? (
                <video
                  key={activeMode.id}
                  ref={stageVideoRef}
                  src={activeMode.video.src}
                  poster={activeMode.video.poster}
                  muted
                  playsInline
                  loop={activeMode.ambient}
                  controls={!activeMode.ambient}
                  preload="metadata"
                  aria-label={activeMode.video.ariaLabel}
                  className="h-full w-full object-contain bg-[#0a1218]"
                  onPlay={() => setAmbientPlaying(true)}
                  onPause={() => setAmbientPlaying(false)}
                />
              ) : (
                <Image
                  src={activeMode.image.src}
                  alt={activeMode.image.alt}
                  fill
                  sizes="(max-width: 700px) 92vw, 44vw"
                  className="object-contain"
                />
              )}
            </div>

            <figcaption>
              <span>{activeMode.caption}</span>
              <Link
                className="viewer-fullsize"
                href="/work/baseline-os#baseline-demos"
              >
                Watch platform demos →
              </Link>
            </figcaption>
          </figure>
        )}

        <div className="viewer-caption">
          <div className="viewer-project-actions">
            {product.playUrl ? (
              <TrackedLink
                href={product.playUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName="live_product_open"
                eventTarget={product.slug === "jiku" ? "jiku-boxing" : product.slug}
                className="btn-primary"
              >
                {product.action}
              </TrackedLink>
            ) : (
              <TrackedLink
                href="/work/baseline-os#baseline-demos"
                eventName="case_study_open"
                eventTarget="baseline-demos"
                className="btn-primary"
              >
                Watch platform demos
              </TrackedLink>
            )}
            <TrackedLink
              href={`/work/${product.slug}`}
              eventName="case_study_open"
              eventTarget={product.slug}
              className="studio-text-link"
              aria-label={`Read the case study for ${product.title}`}
            >
              Case study
            </TrackedLink>
          </div>
          {product.playUrl && (
            <div className="viewer-qr">
              <div className="viewer-qr-frame">
                <QRCodeSVG
                  value={product.playUrl}
                  size={68}
                  marginSize={2}
                  fgColor="#13221b"
                  bgColor="#ffffff"
                  aria-hidden="true"
                />
              </div>
              <span>
                Scan to play
                <br />
                on your phone
              </span>
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={lightboxRef}
        className="portfolio-dialog portfolio-dialog-wide"
        aria-label={activeMode.caption}
        onClose={handleLightboxClose}
        onClick={(e) => {
          if (e.target === lightboxRef.current) lightboxRef.current.close();
        }}
      >
        <div className="dialog-header">
          <div>
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              Baseline OS · {activeMode.licenseLabel}
            </p>
            <p className="mt-1 text-sm text-white/90">{activeMode.caption}</p>
          </div>
          <button
            ref={closeIconRef}
            type="button"
            className="dialog-close-icon"
            aria-label="Close full-screen inspection"
            onClick={() => lightboxRef.current?.close()}
          >
            ×
          </button>
        </div>
        <div className="relative bg-[#0b1510] p-4">
          {activeMode.kind === "video" ? (
            <div className="baseline-video-bezel mx-auto max-h-[75dvh] w-full">
              <video
                key={`modal-${activeMode.id}`}
                ref={modalVideoRef}
                src={activeMode.video.src}
                poster={activeMode.video.poster}
                controls
                muted
                playsInline
                loop={activeMode.ambient}
                preload="metadata"
                aria-label={activeMode.video.ariaLabel}
              />
            </div>
          ) : (
            <div
              className="relative mx-auto w-full"
              style={{ aspectRatio: activeMode.image.aspectRatio, maxHeight: "75dvh" }}
            >
              <Image
                src={activeMode.image.src}
                alt={activeMode.image.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
