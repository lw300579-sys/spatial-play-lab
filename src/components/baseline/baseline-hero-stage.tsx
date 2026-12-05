"use client";

import { useEffect, useRef, useState } from "react";
import { BASELINE_VIDEOS, type BaselineVideoAsset } from "@/data/baseline-media";
import { licenseBadgeClass } from "./baseline-badge";

const HERO_CLIPS: readonly BaselineVideoAsset[] = [
  BASELINE_VIDEOS.cc0Wipe,
  BASELINE_VIDEOS.cc0Tracking1080p,
  BASELINE_VIDEOS.productReel,
];

export function BaselineHeroStage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [userPausedAmbient, setUserPausedAmbient] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const stageVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const inspectBtnRef = useRef<HTMLButtonElement>(null);
  const closeIconRef = useRef<HTMLButtonElement>(null);

  const activeClip = HERO_CLIPS[activeIndex] ?? HERO_CLIPS[0];
  const isAmbient = Boolean(activeClip.ambient);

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
    if (!video || !isAmbient) return;
    if (prefersReducedMotion || userPausedAmbient || lightboxOpen) {
      if (!video.paused) video.pause();
      return;
    }
    void video.play().catch(() => {});
  }, [activeIndex, isAmbient, lightboxOpen, prefersReducedMotion, userPausedAmbient]);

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
    <>
      <figure className="case-overview-preview baseline-hero-shell">
        <div className="baseline-stage-topbar">
          <div className="viewer-match-pills" role="group" aria-label="Baseline OS demo clips">
            {HERO_CLIPS.map((clip, idx) => (
              <button
                key={clip.id}
                type="button"
                aria-pressed={activeIndex === idx}
                onClick={() => setActiveIndex(idx)}
              >
                {clip.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAmbient && (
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

        <div className="baseline-video-bezel w-full">
          <video
            key={activeClip.id}
            ref={stageVideoRef}
            src={activeClip.src}
            poster={activeClip.poster}
            muted
            playsInline
            loop={activeClip.id !== "product-reel"}
            controls={!isAmbient}
            preload="metadata"
            aria-label={activeClip.ariaLabel}
            onPlay={() => setAmbientPlaying(true)}
            onPause={() => setAmbientPlaying(false)}
          />
        </div>

        <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#d7e1e6]">
          <span className="flex flex-wrap items-center gap-2">
            <span className={licenseBadgeClass(activeClip.license, "dark")}>
              {activeClip.licenseLabel}
            </span>
            <span className="font-mono tabular-nums text-[#c5d6cc]">{activeClip.specs}</span>
          </span>
          <a href="#baseline-demos" className="viewer-fullsize">
            All 5 video demos ↓
          </a>
        </figcaption>
      </figure>

      <dialog
        ref={lightboxRef}
        className="portfolio-dialog portfolio-dialog-wide"
        aria-label={activeClip.title}
        onClose={handleLightboxClose}
        onClick={(event) => {
          if (event.target === lightboxRef.current) {
            lightboxRef.current.close();
          }
        }}
      >
        <div className="dialog-header">
          <div>
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              Baseline OS · {activeClip.licenseLabel}
            </p>
            <p className="mt-1 text-sm text-white/90">
              {activeClip.title} ({activeClip.specs})
            </p>
          </div>
          <button
            ref={closeIconRef}
            type="button"
            className="dialog-close-icon"
            aria-label="Close full-screen video"
            onClick={() => lightboxRef.current?.close()}
          >
            ×
          </button>
        </div>
        <div className="bg-[#0b1510] p-4">
          <div className="baseline-video-bezel mx-auto max-h-[75dvh] w-full">
            <video
              key={`modal-${activeClip.id}`}
              ref={modalVideoRef}
              src={activeClip.src}
              poster={activeClip.poster}
              controls
              muted
              playsInline
              loop={activeClip.id !== "product-reel"}
              preload="metadata"
              aria-label={activeClip.ariaLabel}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
