"use client";

import { useEffect, useRef, useState } from "react";
import { BASELINE_VIDEOS } from "@/data/baseline-media";
import { licenseBadgeClass } from "./baseline-badge";

const activeClip = BASELINE_VIDEOS.cc0Wipe;

export function BaselineHeroStage() {
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [userPausedAmbient, setUserPausedAmbient] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const stageVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const inspectBtnRef = useRef<HTMLButtonElement>(null);
  const closeIconRef = useRef<HTMLButtonElement>(null);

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
    if (!video) return;
    if (prefersReducedMotion || userPausedAmbient || lightboxOpen) {
      if (!video.paused) video.pause();
      return;
    }
    void video.play().catch(() => {});
  }, [lightboxOpen, prefersReducedMotion, userPausedAmbient]);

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
          <span className="flex flex-wrap items-center gap-2">
            <span className={licenseBadgeClass(activeClip.license, "dark")}>
              {activeClip.licenseLabel}
            </span>
            <span className="font-mono text-[0.72rem] tabular-nums text-[#c5d6cc]">
              {activeClip.specs}
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="gameplay-toggle gameplay-toggle-secondary"
              style={{ minHeight: "40px", padding: "0.25rem 0.65rem", fontSize: "0.75rem" }}
              aria-pressed={ambientPlaying}
              onClick={handleAmbientToggle}
            >
              {ambientPlaying ? "Pause" : "Play"}
            </button>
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
            ref={stageVideoRef}
            src={activeClip.src}
            poster={activeClip.poster}
            muted
            playsInline
            loop
            preload="metadata"
            aria-label={activeClip.ariaLabel}
            onPlay={() => setAmbientPlaying(true)}
            onPause={() => setAmbientPlaying(false)}
          />
        </div>

        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#d7e1e6]">
          <span>Raw CC0 hard-court footage wiping to court wireframe, ball trail, and pose overlays</span>
          <a href="#baseline-demos" className="viewer-fullsize">
            All 4 video demos ↓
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
              loop
              preload="metadata"
              aria-label={activeClip.ariaLabel}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
