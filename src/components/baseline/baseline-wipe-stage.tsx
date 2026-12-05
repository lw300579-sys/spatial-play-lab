"use client";

import { useEffect, useRef, useState } from "react";
import { BASELINE_VIDEOS } from "@/data/baseline-media";
import { licenseBadgeClass } from "./baseline-badge";

const wipeVideo = BASELINE_VIDEOS.cc0Wipe;

export function BaselineWipeStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setPrefersReducedMotion(mediaQuery.matches);
      if (mediaQuery.matches && videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    };
    syncMotion();
    mediaQuery.addEventListener("change", syncMotion);
    return () => mediaQuery.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    if (prefersReducedMotion || userPaused) {
      if (!video.paused) video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          void video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [prefersReducedMotion, userPaused]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      void video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  }

  return (
    <div
      ref={containerRef}
      className="flagship-stage flagship-stage-baseline-os baseline-wipe-stage"
    >
      <div className="baseline-stage-topbar">
        <div className="flex flex-wrap items-center gap-2">
          <span className={licenseBadgeClass(wipeVideo.license, "dark")}>
            {wipeVideo.licenseLabel}
          </span>
          <span className="font-mono text-[0.7rem] tabular-nums text-[#c5d6cc]">
            {wipeVideo.specs}
          </span>
        </div>

        <button
          type="button"
          className="gameplay-toggle gameplay-toggle-secondary"
          style={{ minHeight: "40px", padding: "0.25rem 0.7rem", fontSize: "0.75rem" }}
          aria-pressed={isPlaying}
          onClick={togglePlayback}
        >
          {isPlaying ? "Pause wipe" : "Play wipe"}
        </button>
      </div>

      <div className="baseline-video-bezel w-full">
        <video
          ref={videoRef}
          src={wipeVideo.src}
          poster={wipeVideo.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={wipeVideo.ariaLabel}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      </div>

      <p className="baseline-stage-caption">
        Raw CC0 hard-court footage wiping to ITF court wireframe, WASB ball trajectory, Near/Far pose overlays, and Court Radar.
      </p>
    </div>
  );
}
