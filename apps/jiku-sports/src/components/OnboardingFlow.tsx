import { useState } from "react";
import type { JikuSportId } from "../lib/habitCore.ts";
import { triggerCrossPlatformHaptic } from "../lib/nativeBridge.ts";
import type { DailyGoalMode, OnboardingResult } from "../lib/shareIntents.ts";
import { getSportMeta } from "../lib/sportsRegistry.ts";
import { IconArrowRight, IconBaseball, IconBoxing, IconCheck, IconTennis } from "./Icons.tsx";

interface OnboardingFlowProps {
  initialName: string;
  onComplete: (result: OnboardingResult) => void;
  onSkip: () => void;
}

const ARENA_OPTIONS: Array<{
  id: JikuSportId;
  title: string;
  proof: string;
  hook: string;
  icon: typeof IconBoxing;
}> = [
  {
    id: "boxing",
    title: "Boxing",
    proof: "1:1 Glove Tracking",
    hook: "Throw real combos, slip shots, trigger 3s KO replays.",
    icon: IconBoxing,
  },
  {
    id: "tennis",
    title: "Tennis",
    proof: "60 FPS · 17ms Court",
    hook: "Early pulls cross-court. Clay bounces high. Grass skids low.",
    icon: IconTennis,
  },
  {
    id: "baseball",
    title: "Baseball",
    proof: "489 ft Moonshots",
    hook: "Two-handed swings with live exit velocity & spray angle.",
    icon: IconBaseball,
  },
];

const RHYTHM_OPTIONS: Array<{
  id: DailyGoalMode;
  title: string;
  time: string;
  detail: string;
}> = [
  {
    id: "spark_90s",
    title: "Daily Spark · 1 Arena",
    time: "90 sec / day",
    detail: "Fast enough to beat your afternoon scroll. Keeps your streak alive.",
  },
  {
    id: "triathlon_3",
    title: "Full 3-Sport Ring",
    time: "4 min / day",
    detail: "Boxing + Tennis + Baseball. Closes the daily ring & earns Grace Shields.",
  },
];

export function OnboardingFlow({ initialName, onComplete, onSkip }: OnboardingFlowProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [sport, setSport] = useState<JikuSportId>("boxing");
  const [goalMode, setGoalMode] = useState<DailyGoalMode>("triathlon_3");
  const [displayName, setDisplayName] = useState(initialName === "Athlete" ? "" : initialName);

  const selectedMeta = getSportMeta(sport);
  const cleanName = displayName.trim() || "Athlete";

  function handleNext(nextStep: 0 | 1 | 2) {
    triggerCrossPlatformHaptic("light");
    setStep(nextStep);
  }

  function handleFinish() {
    triggerCrossPlatformHaptic("success");
    onComplete({ sport, goalMode, displayName: cleanName });
  }

  return (
    <div className="jk-onboard-backdrop" role="dialog" aria-modal="true" aria-label="Welcome to Jiku Sports">
      <div className="jk-onboard-card">
        <div className="jk-onboard-top">
          <div className="jk-onboard-dots" aria-label={`Step ${step + 1} of 3`}>
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={`jk-onboard-dot ${idx === step ? "is-active" : idx < step ? "is-done" : ""}`}
              />
            ))}
          </div>
          <button
            type="button"
            className="jk-onboard-skip"
            onClick={() => {
              triggerCrossPlatformHaptic("light");
              onSkip();
            }}
          >
            Skip
          </button>
        </div>

        {step === 0 && (
          <div className="jk-onboard-pane">
            <p className="jk-eyebrow">Camera AR · Zero Downloads</p>
            <h2 className="jk-onboard-h2">Your phone is now a Wii.</h2>
            <p className="jk-onboard-sub">
              No controllers. No headset. Step back 5 feet and pick the first arena you want to try.
            </p>

            <div className="jk-arena-pick-list" role="radiogroup" aria-label="Opening sport">
              {ARENA_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = sport === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`jk-arena-pick ${active ? "is-active" : ""}`}
                    onClick={() => {
                      triggerCrossPlatformHaptic("light");
                      setSport(opt.id);
                    }}
                  >
                    <span className="jk-arena-pick-icon">
                      <Icon active={active} size={22} />
                    </span>
                    <span className="jk-arena-pick-copy">
                      <strong>
                        {opt.title}
                        <span className="jk-arena-proof">{opt.proof}</span>
                      </strong>
                      <small>{opt.hook}</small>
                    </span>
                    <span className="jk-arena-check" aria-hidden="true">
                      {active ? <IconCheck size={14} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="jk-btn jk-btn-primary jk-onboard-cta"
              onClick={() => handleNext(1)}
            >
              Lock {selectedMeta.title.replace("Jiku ", "")} as First Arena
              <IconArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="jk-onboard-pane">
            <p className="jk-eyebrow">Step 2 of 3 · Personal Rhythm</p>
            <h2 className="jk-onboard-h2">4 hours scrolling. Or 90 seconds swinging.</h2>
            <p className="jk-onboard-sub">
              Choose the pace that feels effortless. Every run runs 100% on-device — camera frames never leave your phone.
            </p>

            <div className="jk-rhythm-list" role="radiogroup" aria-label="Daily target">
              {RHYTHM_OPTIONS.map((opt) => {
                const active = goalMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`jk-rhythm-pick ${active ? "is-active" : ""}`}
                    onClick={() => {
                      triggerCrossPlatformHaptic("light");
                      setGoalMode(opt.id);
                    }}
                  >
                    <div className="jk-rhythm-head">
                      <strong>{opt.title}</strong>
                      <span className="jk-arena-proof tabular">{opt.time}</span>
                    </div>
                    <small>{opt.detail}</small>
                  </button>
                );
              })}
            </div>

            <label className="jk-onboard-field" htmlFor="jk-onboard-handle">
              <span className="jk-eyebrow">Your leaderboard handle (optional)</span>
              <input
                id="jk-onboard-handle"
                type="text"
                maxLength={24}
                className="jk-input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Ari, Ace, Slugger"
              />
            </label>

            <div className="jk-onboard-row-btns">
              <button
                type="button"
                className="jk-btn jk-btn-secondary"
                onClick={() => handleNext(0)}
              >
                Back
              </button>
              <button
                type="button"
                className="jk-btn jk-btn-primary jk-onboard-cta"
                onClick={() => handleNext(2)}
              >
                Build My Day-0 Card
                <IconArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="jk-onboard-pane">
            <p className="jk-eyebrow">Day-0 Mission Ready</p>
            <h2 className="jk-onboard-h2">Step into the ring, {cleanName}.</h2>

            <div className="jk-day0-passport">
              <div className="jk-day0-passport-top">
                <span className="jk-mark" aria-hidden="true">JK</span>
                <div>
                  <p className="jk-eyebrow">Jiku Athlete Passport</p>
                  <strong className="jk-day0-name">{cleanName}</strong>
                </div>
                <span className="jk-shield-pill tabular">DAY 0</span>
              </div>
              <div className="jk-day0-stats tabular">
                <div>
                  <span>First Arena</span>
                  <strong>{selectedMeta.title.replace("Jiku ", "")}</strong>
                </div>
                <div>
                  <span>Daily Target</span>
                  <strong>{goalMode === "spark_90s" ? "90s Spark" : "3-Sport Ring"}</strong>
                </div>
                <div>
                  <span>Benchmark</span>
                  <strong>{selectedMeta.sampleBestLabel}</strong>
                </div>
              </div>
              <p className="jk-day0-note">
                Tip: Prop your phone at waist height with bright front lighting — or tap controls work instantly anywhere.
              </p>
            </div>

            <button
              type="button"
              className="jk-btn jk-btn-primary jk-onboard-cta"
              onClick={handleFinish}
            >
              Launch {selectedMeta.title.replace("Jiku ", "")} Now
              <IconArrowRight size={18} />
            </button>

            <button
              type="button"
              className="jk-onboard-secondary-link"
              onClick={() => {
                triggerCrossPlatformHaptic("light");
                onSkip();
              }}
            >
              Take me to the 3-sport hub first
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
