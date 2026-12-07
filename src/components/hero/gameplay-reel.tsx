"use client";

import { useCallback, useId, useRef, useState } from "react";
import Image from "next/image";
import type { GameplayCapture } from "@/data/gameplay";

function formatClock(seconds: number) {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const whole = Math.floor(safe);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatChapterTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const whole = Math.floor(safe);
  const decimal = Math.round((safe - whole) * 10);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  const base = `${mins}:${String(secs).padStart(2, "0")}`;
  return decimal > 0 ? `${base}.${decimal}` : base;
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill={muted ? "none" : "currentColor"} />
      {muted ? (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  );
}

export function GameplayReel({ game, priority = false }: { game: GameplayCapture; priority?: boolean }) {
  const playerId = useId();
  const watchBtnRef = useRef<HTMLButtonElement>(null);
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const mutedRef = useRef(muted);
  const volumeRef = useRef(volume);
  const [duration, setDuration] = useState<number>(game.duration);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState(false);

  const startWithAudioFallback = useCallback((video: HTMLVideoElement, desiredMuted: boolean, desiredVolume: number) => {
    video.volume = desiredVolume;
    video.muted = desiredMuted;
    const playPromise = video.play();
    if (!playPromise) return;
    playPromise.catch(() => {
      if (!video.muted) {
        video.muted = true;
        setMuted(true);
        void video.play().catch(() => setPaused(true));
      } else {
        setPaused(true);
      }
    });
  }, []);

  const attachPlayer = useCallback(
    (video: HTMLVideoElement | null) => {
      playerRef.current = video;
      if (!video) return;

      if (pendingSeekRef.current !== null) {
        const targetTime = pendingSeekRef.current;
        pendingSeekRef.current = null;
        const applySeek = () => {
          video.currentTime = targetTime;
          setCurrentTime(targetTime);
          startWithAudioFallback(video, mutedRef.current, volumeRef.current);
        };
        if (video.readyState >= 1) {
          applySeek();
        } else {
          video.addEventListener("loadedmetadata", applySeek, { once: true });
        }
      } else {
        startWithAudioFallback(video, mutedRef.current, volumeRef.current);
      }
      video.focus({ preventScroll: true });
    },
    [startWithAudioFallback],
  );

  function startPlayback(seekSeconds?: number) {
    setError(false);
    setPaused(false);
    if (typeof seekSeconds === "number") {
      pendingSeekRef.current = seekSeconds;
    }
    setPlaying(true);
  }

  function close(withError = false) {
    setPlaying(false);
    setPaused(false);
    setCurrentTime(0);
    setError(withError);
    requestAnimationFrame(() => watchBtnRef.current?.focus({ preventScroll: true }));
  }

  function handleChapterClick(seconds: number) {
    setError(false);
    if (!playing) {
      startPlayback(seconds);
      return;
    }
    const video = playerRef.current;
    if (!video) return;
    video.currentTime = seconds;
    setCurrentTime(seconds);
    startWithAudioFallback(video, muted, volume);
  }

  function togglePlayPause() {
    const video = playerRef.current;
    if (!video) return;
    if (video.paused) {
      startWithAudioFallback(video, muted, volume);
    } else {
      video.pause();
    }
  }

  function toggleMute() {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    const video = playerRef.current;
    if (video) {
      video.muted = nextMuted;
      if (!nextMuted && volumeRef.current === 0) {
        volumeRef.current = 0.85;
        setVolume(0.85);
        video.volume = 0.85;
      }
    }
  }

  function handleVolumeChange(nextVolume: number) {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    volumeRef.current = clamped;
    setVolume(clamped);
    const nextMuted = clamped === 0;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    const video = playerRef.current;
    if (video) {
      video.volume = clamped;
      video.muted = nextMuted;
    }
  }

  function handleSeek(nextTime: number) {
    const clamped = Math.max(0, Math.min(duration, nextTime));
    setCurrentTime(clamped);
    const video = playerRef.current;
    if (video) {
      video.currentTime = clamped;
    }
  }

  const isLiveIphone = game.capture.toLowerCase().includes("iphone");
  const safeDuration = Math.max(0.1, duration || game.duration);
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));
  const activeChapterIndex = playing
    ? game.chapters.reduce((acc, ch, idx) => (currentTime >= ch.time - 0.15 ? idx : acc), 0)
    : -1;
  const audioLive = playing && !paused && !muted && volume > 0;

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
          {!playing && (
            <button
              type="button"
              className="gameplay-poster-play"
              aria-label="Play iPhone gameplay video with sound"
              onClick={() => startPlayback()}
            >
              <span className="gameplay-poster-play-badge" aria-hidden="true">
                <span className="gameplay-poster-triangle" />
              </span>
            </button>
          )}
          {playing && (
            <video
              ref={attachPlayer}
              src={game.clip}
              playsInline
              loop
              muted={muted}
              preload="none"
              tabIndex={0}
              aria-label={`${game.title} gameplay clip`}
              onLoadedMetadata={(event) => {
                const mediaDur = event.currentTarget.duration;
                if (Number.isFinite(mediaDur) && mediaDur > 0) setDuration(mediaDur);
              }}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
              onVolumeChange={(event) => {
                setMuted(event.currentTarget.muted);
                setVolume(event.currentTarget.volume);
              }}
              onError={() => close(true)}
            />
          )}
        </div>
      </div>

      <div className="gameplay-notes">
        <div className="gameplay-meta-row">
          <p className="gameplay-capture tabular-nums">
            {isLiveIphone && <span className="live-dot" aria-hidden="true" />}
            <span>{game.capture} · {Math.round(safeDuration)} sec</span>
          </p>

          <span className="gameplay-sound-pill" data-active={audioLive ? "true" : "false"}>
            <span className="audio-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>{muted ? "Muted" : audioLive ? "Sound live" : "Sound on"}</span>
          </span>
        </div>

        <p className="gameplay-description">{game.description}</p>

        <div className="gameplay-scrubber-row">
          <div className="gameplay-scrubber" style={{ ["--progress" as string]: `${progressPct}%` }}>
            <div className="gameplay-progress-track" aria-hidden="true">
              <div className="gameplay-progress-fill" style={{ width: `${progressPct}%` }} />
              {game.chapters.map((ch) => (
                <span
                  key={ch.time}
                  className="gameplay-chapter-tick"
                  style={{ left: `${Math.min(99, (ch.time / safeDuration) * 100)}%` }}
                />
              ))}
            </div>
            {playing && (
              <input
                type="range"
                className="gameplay-scrubber-input"
                min={0}
                max={Number(safeDuration.toFixed(2))}
                step={0.1}
                value={Math.min(currentTime, safeDuration)}
                aria-label={`Seek ${game.title} gameplay clip`}
                onChange={(event) => handleSeek(Number(event.currentTarget.value))}
              />
            )}
          </div>
          <span className="gameplay-clock tabular-nums" aria-live="off">
            {formatClock(currentTime)} / {formatClock(safeDuration)}
          </span>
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
                className="gameplay-toggle"
                onClick={togglePlayPause}
              >
                {paused ? "Resume" : "Pause"}
              </button>
              <div className="gameplay-audio-cluster">
                <button
                  type="button"
                  className="gameplay-icon-btn"
                  aria-pressed={!muted}
                  aria-label={muted ? "Unmute game audio" : "Mute game audio"}
                  onClick={toggleMute}
                >
                  <SpeakerIcon muted={muted} />
                </button>
                <input
                  type="range"
                  className="gameplay-volume-slider"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  aria-label="Game audio volume"
                  onChange={(event) => handleVolumeChange(Number(event.currentTarget.value))}
                />
              </div>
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
                onClick={() => startPlayback()}
              >
                <span aria-hidden="true">▶</span> Watch clip
              </button>
              <button
                type="button"
                className="gameplay-toggle gameplay-toggle-secondary gameplay-mute-pref"
                aria-pressed={!muted}
                aria-label={muted ? "Unmute game audio before playing" : "Mute game audio before playing"}
                onClick={toggleMute}
              >
                <SpeakerIcon muted={muted} />
                <span>{muted ? "Muted" : "Sound on"}</span>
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
