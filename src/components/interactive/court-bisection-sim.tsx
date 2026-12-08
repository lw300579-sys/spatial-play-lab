"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

type ViewMode = "rectified" | "perspective";

interface Vec2 {
  x: number;
  y: number;
}

const LOGICAL_W = 580;
const LOGICAL_H = 340;

// Regulation singles tennis court dimensions in meters
const HALF_W = 4.115; // 8.23m total singles width
const COURT_LEN = 23.77;
const NET_Y = 11.885;
const SERVICE_NEAR_Y = 5.485;
const SERVICE_FAR_Y = 18.285;

const PRESETS = [
  {
    id: "wide-deuce",
    label: "Wide deuce forehand",
    opponent: { x: 3.45, y: 22.1 },
    defender: { x: -1.65, y: 0.4 },
  },
  {
    id: "short-mid",
    label: "Short mid-court attack",
    opponent: { x: -1.35, y: 15.8 },
    defender: { x: 1.9, y: 0.6 },
  },
  {
    id: "deep-ad",
    label: "Deep ad-side stretch",
    opponent: { x: -3.7, y: 23.2 },
    defender: { x: 0.25, y: 0.2 },
  },
] as const;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function projectPoint(pt: Vec2, viewMode: ViewMode): Vec2 {
  if (viewMode === "rectified") {
    // Top-down vertical court orientation: far baseline at top, near baseline at bottom
    const padX = 118;
    const padY = 26;
    const drawW = LOGICAL_W - padX * 2;
    const drawH = LOGICAL_H - padY * 2;
    // Slight margin outside singles sidelines for wide shots
    const normX = (pt.x + 5.6) / 11.2;
    const normY = 1 - (pt.y + 1.5) / (COURT_LEN + 3.0);
    return {
      x: padX + normX * drawW,
      y: padY + normY * drawH,
    };
  }

  // Monocular broadcast camera perspective (camera behind near baseline)
  const t = clamp((pt.y + 1.5) / (COURT_LEN + 3.0), -0.1, 1.15);
  const depthScale = 1 / (1 + t * 1.15); // Far baseline narrows to ~46.5% width
  const cx = LOGICAL_W * 0.5;
  const nearY = LOGICAL_H - 28;
  const farY = 34;
  // Perspective-compressed vertical coordinate
  const perspT = (t * 1.68) / (1 + t * 0.68);
  const sy = nearY - perspT * (nearY - farY);
  const sx = cx + (pt.x / 5.6) * (LOGICAL_W * 0.42) * depthScale;
  return { x: sx, y: sy };
}

function unprojectPoint(screen: Vec2, viewMode: ViewMode): Vec2 {
  if (viewMode === "rectified") {
    const padX = 118;
    const padY = 26;
    const drawW = LOGICAL_W - padX * 2;
    const drawH = LOGICAL_H - padY * 2;
    const normX = (screen.x - padX) / drawW;
    const normY = 1 - (screen.y - padY) / drawH;
    return {
      x: normX * 11.2 - 5.6,
      y: normY * (COURT_LEN + 3.0) - 1.5,
    };
  }

  const cx = LOGICAL_W * 0.5;
  const nearY = LOGICAL_H - 28;
  const farY = 34;
  const perspT = clamp((nearY - screen.y) / (nearY - farY), -0.05, 1.05);
  const t = perspT / Math.max(1.68 - 0.68 * perspT, 0.15);
  const depthScale = 1 / (1 + t * 1.15);
  const x = ((screen.x - cx) / ((LOGICAL_W * 0.42) * depthScale)) * 5.6;
  const y = t * (COURT_LEN + 3.0) - 1.5;
  return { x, y };
}

function computeBisection(opponent: Vec2, defender: Vec2) {
  // Threat rays from opponent contact to near baseline sideline corners
  const leftCorner = { x: -HALF_W, y: 0 };
  const rightCorner = { x: HALF_W, y: 0 };

  const vLx = leftCorner.x - opponent.x;
  const vLy = leftCorner.y - opponent.y;
  const lenL = Math.hypot(vLx, vLy) || 1;
  const uLx = vLx / lenL;
  const uLy = vLy / lenL;

  const vRx = rightCorner.x - opponent.x;
  const vRy = rightCorner.y - opponent.y;
  const lenR = Math.hypot(vRx, vRy) || 1;
  const uRx = vRx / lenR;
  const uRy = vRy / lenR;

  const bx = uLx + uRx;
  const by = uLy + uRy;
  const bLen = Math.hypot(bx, by) || 1;
  const ubx = bx / bLen;
  const uby = by / bLen;

  // Intersect bisector ray with defender's baseline depth y = defender.y
  const rayT = (defender.y - opponent.y) / Math.min(uby, -0.05);
  const ghostX = clamp(opponent.x + rayT * ubx, -HALF_W - 0.4, HALF_W + 0.4);
  const ghost: Vec2 = { x: ghostX, y: defender.y };

  const recoveryOffsetM = Math.hypot(defender.x - ghost.x, defender.y - ghost.y);
  const dot = clamp(uLx * uRx + uLy * uRy, -1, 1);
  const coneDeg = Math.round((Math.acos(dot) * 180) / Math.PI);
  const closingMs = Math.round((recoveryOffsetM / 4.2) * 1000);

  // Determine which sideline corner is more exposed (further from actual defender)
  const distLeft = Math.abs(defender.x - leftCorner.x);
  const distRight = Math.abs(defender.x - rightCorner.x);
  const exposedCorner = distLeft > distRight ? leftCorner : rightCorner;

  return { ghost, leftCorner, rightCorner, exposedCorner, recoveryOffsetM, coneDeg, closingMs };
}

export function CourtBisectionSim() {
  const baseId = useId();
  const oppSliderId = `${baseId}-opp-x`;
  const defSliderId = `${baseId}-def-x`;

  const [viewMode, setViewMode] = useState<ViewMode>("rectified");
  const [opponent, setOpponent] = useState<Vec2>(PRESETS[0].opponent);
  const [defender, setDefender] = useState<Vec2>(PRESETS[0].defender);
  const [activePreset, setActivePreset] = useState<string>(PRESETS[0].id);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef<"opponent" | "defender" | null>(null);
  const activePointerRef = useRef<number | null>(null);

  const metrics = computeBisection(opponent, defender);

  const drawCourt = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scaleX = canvas.width / (LOGICAL_W * dpr);
    const scaleY = canvas.height / (LOGICAL_H * dpr);

    ctx.save();
    ctx.setTransform(dpr * scaleX, 0, 0, dpr * scaleY, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    const p = (pt: Vec2) => projectPoint(pt, viewMode);

    // Subtle court surface polygon
    const cBL = p({ x: -HALF_W, y: 0 });
    const cBR = p({ x: HALF_W, y: 0 });
    const cTR = p({ x: HALF_W, y: COURT_LEN });
    const cTL = p({ x: -HALF_W, y: COURT_LEN });

    ctx.fillStyle = "rgba(30, 77, 58, 0.34)";
    ctx.beginPath();
    ctx.moveTo(cBL.x, cBL.y);
    ctx.lineTo(cBR.x, cBR.y);
    ctx.lineTo(cTR.x, cTR.y);
    ctx.lineTo(cTL.x, cTL.y);
    ctx.closePath();
    ctx.fill();

    // Exposed open-court triangle from opponent to ghost & exposed corner
    const pOpp = p(opponent);
    const pDef = p(defender);
    const pGhost = p(metrics.ghost);
    const pExposed = p(metrics.exposedCorner);

    if (metrics.recoveryOffsetM > 0.2) {
      ctx.fillStyle = "rgba(227, 109, 88, 0.16)";
      ctx.beginPath();
      ctx.moveTo(pOpp.x, pOpp.y);
      ctx.lineTo(pGhost.x, pGhost.y);
      ctx.lineTo(pExposed.x, pExposed.y);
      ctx.closePath();
      ctx.fill();
    }

    // Regulation court lines
    const drawLine = (a: Vec2, b: Vec2, color: string, width = 1.5, dash: number[] = []) => {
      const pa = p(a);
      const pb = p(b);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    const lineCol = "rgba(244, 246, 236, 0.42)";
    drawLine({ x: -HALF_W, y: 0 }, { x: HALF_W, y: 0 }, lineCol, 1.8);
    drawLine({ x: -HALF_W, y: COURT_LEN }, { x: HALF_W, y: COURT_LEN }, lineCol, 1.8);
    drawLine({ x: -HALF_W, y: 0 }, { x: -HALF_W, y: COURT_LEN }, lineCol, 1.8);
    drawLine({ x: HALF_W, y: 0 }, { x: HALF_W, y: COURT_LEN }, lineCol, 1.8);

    // Service lines & center service line
    drawLine({ x: -HALF_W, y: SERVICE_NEAR_Y }, { x: HALF_W, y: SERVICE_NEAR_Y }, "rgba(244, 246, 236, 0.25)", 1.2);
    drawLine({ x: -HALF_W, y: SERVICE_FAR_Y }, { x: HALF_W, y: SERVICE_FAR_Y }, "rgba(244, 246, 236, 0.25)", 1.2);
    drawLine({ x: 0, y: SERVICE_NEAR_Y }, { x: 0, y: SERVICE_FAR_Y }, "rgba(244, 246, 236, 0.25)", 1.2);

    // Net line
    drawLine({ x: -HALF_W - 0.5, y: NET_Y }, { x: HALF_W + 0.5, y: NET_Y }, "rgba(255, 255, 255, 0.72)", 2.2);

    // Threat cone rays
    drawLine(opponent, metrics.leftCorner, "rgba(227, 109, 88, 0.55)", 1.3, [4, 4]);
    drawLine(opponent, metrics.rightCorner, "rgba(227, 109, 88, 0.55)", 1.3, [4, 4]);

    // Bisection axis ray
    drawLine(opponent, metrics.ghost, "rgba(200, 240, 106, 0.85)", 2);

    // Recovery delta vector between actual defender and counterfactual ghost
    if (metrics.recoveryOffsetM > 0.15) {
      drawLine(defender, metrics.ghost, "#c8f06a", 2.2, [5, 3]);
    }

    // Counterfactual Ghost handle (volt)
    ctx.fillStyle = "rgba(200, 240, 106, 0.2)";
    ctx.beginPath();
    ctx.arc(pGhost.x, pGhost.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c8f06a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pGhost.x, pGhost.y, 7, 0, Math.PI * 2);
    ctx.stroke();

    // Actual Defender handle (crisp white, draggable)
    ctx.fillStyle = "#f6f7f5";
    ctx.beginPath();
    ctx.arc(pDef.x, pDef.y, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#101d17";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Opponent contact handle (terracotta, draggable)
    ctx.fillStyle = "#e36d58";
    ctx.beginPath();
    ctx.arc(pOpp.x, pOpp.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Labels
    ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#f2a495";
    ctx.fillText("STRIKER", pOpp.x + 11, pOpp.y + 4);
    ctx.fillStyle = "#c8f06a";
    ctx.fillText("BISECTION GHOST", pGhost.x + 11, pGhost.y - 6);
    ctx.fillStyle = "#f6f7f5";
    ctx.fillText("ACTUAL", pDef.x + 11, pDef.y + 12);

    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.fillText(
      viewMode === "rectified" ? "HOMOGRAPHY: RECTIFIED COURT (METERS)" : "RAW BROADCAST PERSPECTIVE (PROJECTED PX)",
      14,
      18,
    );

    ctx.restore();
  }, [defender, metrics, opponent, viewMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(Math.round((rect.width || LOGICAL_W) * dpr), LOGICAL_W);
      const targetH = Math.max(Math.round((rect.height || LOGICAL_H) * dpr), LOGICAL_H);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      drawCourt();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [drawCourt]);

  useEffect(() => {
    drawCourt();
  }, [drawCourt]);

  function logicalCoords(event: React.PointerEvent<HTMLCanvasElement>): Vec2 | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(rect.width, 1)) * LOGICAL_W,
      y: ((event.clientY - rect.top) / Math.max(rect.height, 1)) * LOGICAL_H,
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    const screen = logicalCoords(event);
    if (!screen) return;

    const pOpp = projectPoint(opponent, viewMode);
    const pDef = projectPoint(defender, viewMode);
    const distOpp = Math.hypot(screen.x - pOpp.x, screen.y - pOpp.y);
    const distDef = Math.hypot(screen.x - pDef.x, screen.y - pDef.y);

    if (distOpp <= 32 || distDef <= 32) {
      draggingRef.current = distOpp <= distDef ? "opponent" : "defender";
      activePointerRef.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      setActivePreset("custom");
    }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current || activePointerRef.current !== event.pointerId) return;
    const screen = logicalCoords(event);
    if (!screen) return;
    const court = unprojectPoint(screen, viewMode);

    if (draggingRef.current === "opponent") {
      setOpponent({
        x: clamp(court.x, -4.6, 4.6),
        y: clamp(court.y, NET_Y + 1.5, COURT_LEN + 0.8),
      });
    } else {
      setDefender({
        x: clamp(court.x, -4.6, 4.6),
        y: clamp(court.y, -1.0, 5.2),
      });
    }
  }

  function handlePointerRelease(event: React.PointerEvent<HTMLCanvasElement>) {
    if (activePointerRef.current === event.pointerId) {
      draggingRef.current = null;
      activePointerRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  }

  return (
    <section
      className="border-b border-[var(--rule)] bg-[var(--paper-recessed)] py-14 sm:py-20"
      aria-labelledby="court-bisection-heading"
    >
      <div className="portfolio-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="court-bisection-heading"
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Court homography &amp; recovery geometry
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
              Drag either player or switch between rectified court meters and raw broadcast
              perspective to see how recovery angles shift.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Court projection mode">
            <button
              type="button"
              className={viewMode === "rectified" ? "btn-primary" : "btn-secondary"}
              style={{ minHeight: "40px", padding: "0.35rem 0.8rem", fontSize: "0.78rem" }}
              aria-pressed={viewMode === "rectified"}
              onClick={() => setViewMode("rectified")}
            >
              Rectified 2D court (Homography)
            </button>
            <button
              type="button"
              className={viewMode === "perspective" ? "btn-primary" : "btn-secondary"}
              style={{ minHeight: "40px", padding: "0.35rem 0.8rem", fontSize: "0.78rem" }}
              aria-pressed={viewMode === "perspective"}
              onClick={() => setViewMode("perspective")}
            >
              Broadcast perspective (Raw TV pixels)
            </button>
          </div>
        </div>

        <div className="interactive-panel mt-7">
          <div className="grid gap-5 p-4 lg:grid-cols-[1.28fr_0.72fr] lg:p-5">
            <div ref={stageRef} className="interactive-stage overflow-hidden p-3">
              <canvas
                ref={canvasRef}
                width={LOGICAL_W}
                height={LOGICAL_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerRelease}
                onPointerCancel={handlePointerRelease}
                className="aspect-[580/340] w-full cursor-grab touch-none rounded-[6px] active:cursor-grabbing"
                aria-label="Interactive tennis court geometry canvas; drag striker or defender markers"
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[0.72rem] text-[#c7d7cd]">
                <span>Drag Striker (coral) or Actual defender (white)</span>
                <span className="flex flex-wrap items-center gap-3">
                  <span>
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#e36d58]" />
                    Threat cone
                  </span>
                  <span>
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#c8f06a]" />
                    Bisection ghost
                  </span>
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div>
                <p className="eyebrow">Geometric readout (singles 8.23m × 23.77m)</p>
                <dl className="mt-2.5 grid grid-cols-2 gap-y-2.5 border-y border-[var(--rule)] py-3 tabular-nums">
                  <div className="pr-3">
                    <dt className="font-mono text-[0.7rem] text-[var(--ink-subtle)]">
                      Recovery offset
                    </dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-[var(--forest)]">
                      {metrics.recoveryOffsetM.toFixed(2)}m
                    </dd>
                  </div>
                  <div className="border-l border-[var(--rule)] pl-3">
                    <dt className="font-mono text-[0.7rem] text-[var(--ink-subtle)]">
                      Closing time (@4.2m/s)
                    </dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-[var(--ink)]">
                      {metrics.closingMs}ms
                    </dd>
                  </div>
                  <div className="pr-3">
                    <dt className="font-mono text-[0.7rem] text-[var(--ink-subtle)]">
                      Threat cone angle
                    </dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-[var(--terracotta)]">
                      {metrics.coneDeg}°
                    </dd>
                  </div>
                  <div className="border-l border-[var(--rule)] pl-3">
                    <dt className="font-mono text-[0.7rem] text-[var(--ink-subtle)]">
                      450ms reaction cost
                    </dt>
                    <dd className="mt-0.5 font-mono text-lg font-bold text-[var(--ink)]">
                      1.89m
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-2.5">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                    <label htmlFor={oppSliderId}>Striker lateral position</label>
                    <span className="font-bold tabular-nums text-[var(--ink)]">
                      {opponent.x >= 0 ? "+" : ""}
                      {opponent.x.toFixed(2)}m
                    </span>
                  </div>
                  <input
                    id={oppSliderId}
                    aria-label="Striker lateral position in meters"
                    type="range"
                    min={-4.5}
                    max={4.5}
                    step={0.1}
                    value={opponent.x}
                    onChange={(e) => {
                      setOpponent((prev) => ({ ...prev, x: Number(e.target.value) }));
                      setActivePreset("custom");
                    }}
                    className="mt-1 w-full cursor-pointer accent-[var(--forest)]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                    <label htmlFor={defSliderId}>Defender lateral position</label>
                    <span className="font-bold tabular-nums text-[var(--ink)]">
                      {defender.x >= 0 ? "+" : ""}
                      {defender.x.toFixed(2)}m
                    </span>
                  </div>
                  <input
                    id={defSliderId}
                    aria-label="Defender lateral position in meters"
                    type="range"
                    min={-4.5}
                    max={4.5}
                    step={0.1}
                    value={defender.x}
                    onChange={(e) => {
                      setDefender((prev) => ({ ...prev, x: Number(e.target.value) }));
                      setActivePreset("custom");
                    }}
                    className="mt-1 w-full cursor-pointer accent-[var(--forest)]"
                  />
                </div>
              </div>

              <div className="border-t border-[var(--rule)] pt-3">
                <p className="eyebrow mb-2">Scenario presets</p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={activePreset === preset.id ? "btn-primary" : "btn-secondary"}
                      style={{ minHeight: "40px", padding: "0.25rem 0.65rem", fontSize: "0.74rem" }}
                      aria-pressed={activePreset === preset.id}
                      onClick={() => {
                        setOpponent({ ...preset.opponent });
                        setDefender({ ...preset.defender });
                        setActivePreset(preset.id);
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
