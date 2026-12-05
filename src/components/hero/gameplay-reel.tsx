"use client";

import { useCallback, useId, useRef, useState } from "react";
import Image from "next/image";
import type { GameplayCapture } from "@/data/gameplay";

function formatChapterTime(seconds: number) {
  const whole = Math.floor(seconds);
  const decimal = Math.round((seconds - whole) * 10);
  const base = `0:${String(whole).padStart(2, "0")}`;
  return decimal > 0 ? `${base}.${decimal}` : base;
}

export function GameplayReel({ game, priority = false }: { game: GameplayCapture; priority?: boolean }) {
  const playerId = useId();
  const watchBtnRef = useRef<HTMLButtonElement>(null);
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState(false);

  const attachPlayer = useCallback((video: HTMLVideoElement | null) => {
    playerRef.current = video;
    if (!video) return;

    if (pendingSeekRef.current !== null) {
      const targetTime = pendingSeekRef.current;
      pendingSeekRef.current = null;
      const applySeek = () => {
        video.currentTime = targetTime;
        setCurrentTime(targetTime);
        void video.play().catch(() => {});
      };
      if (video.readyState >= 1) {
        applySeek();
      } else {
        video.addEventListener("loadedmetadata", applySeek, { once: true });
      }
    }
    video.focus({ preventScroll: true });
  }, []);

  function close(withError = false) {
    setPlaying(false);
    setCurrentTime(0);
    setError(withError);
    requestAnimationFrame(() => watchBtnRef.current?.focus({ preventScroll: true }));
  }

  function handleChapterClick(seconds: number) {
    setError(false);
    if (!playing) {
      pendingSeekRef.current = seconds;
      setPlaying(true);
      return;
    }
    const video = playerRef.current;
    if (!video) return;
    video.currentTime = seconds;
    setCurrentTime(seconds);
    void video.play().catch(() => {});
  }

  const isLiveIphone = game.capture.toLowerCase().includes("iphone");
  const progressPct = game.duration > 0 ? Math.min(100, Math.max(0, (currentTime / game.duration) * 100)) : 0;
  const activeChapterIndex = playing
    ? game.chapters.reduce((acc, ch, idx) => (currentTime >= ch.time - 0.15 ? idx : acc), 0)
    : -1;

  return (
    <div className="gameplay-reel">
      <div className="gameplay-bezel">
        <div id={playerId} className="gameplay-frame">
          <Image
            src={game.poster.src}
            alt={playing ? "" : game.poster.alt}
            fill
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            sizes="(max-width: 700px) 42vw, 220px"
            className="object-contain"
          />
          {playing && (
            <video
              ref={attachPlayer}
              src={game.clip}
              playsInline
              muted
              controls
              autoPlay
              preload="none"
              tabIndex={0}
              aria-label={`${game.title} gameplay clip`}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onError={() => close(true)}
            />
          )}
        </div>
      </div>

      <div className="gameplay-notes">
        <p className="gameplay-capture tabular-nums">
          {isLiveIphone && <span className="live-dot" aria-hidden="true" />}
          <span>{game.capture} · {Math.round(game.duration)} sec</span>
        </p>

        <p className="gameplay-description">{game.description}</p>

        <div className="gameplay-progress-track" aria-hidden="true">
          <div className="gameplay-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="gameplay-chapters" role="group" aria-label="Replay chapters">
          {game.chapters.map((chapter, index) => (
            <button
              key={chapter.time}
              type="button"
              className="gameplay-chapter-btn"
              data-active={activeChapterIndex === index ? "true" : "false"}
              aria-controls={playerId}
              onClick={() => handleChapterClick(chapter.time)}
            >
              <span aria-hidden="true">{formatChapterTime(chapter.time)}</span>
              {chapter.label}
            </button>
          ))}
        </div>

        <div className="gameplay-actions">
          {playing ? (
            <>
              <button
                type="button"
                className="gameplay-toggle gameplay-toggle-secondary"
                onClick={() => close()}
              >
                Close clip
              </button>
              <a
                className="gameplay-fullsize"
                href={game.clip}
                target="_blank"
                rel="noopener noreferrer"
              >
                Full-size video
              </a>
            </>
          ) : (
            <>
              <button
                ref={watchBtnRef}
                type="button"
                aria-controls={playerId}
                className="gameplay-toggle"
                onClick={() => {
                  setError(false);
                  setPlaying(true);
                }}
              >
                <span aria-hidden="true">▶</span> Watch clip
              </button>
              <a
                className="gameplay-fullsize"
                href={game.clip}
                target="_blank"
                rel="noopener noreferrer"
              >
                Full-size video
              </a>
            </>
          )}
        </div>

        {error && (
          <p role="status" className="gameplay-error">
            The preview could not play.{" "}
            <a href={game.clip} className="underline">
              Open the video directly
            </a>
            .
          </p>
        )}
      </div>
    </div>
  );
}
