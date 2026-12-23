import { useState } from "react";
import {
  computeAthleteIndex,
  downloadJsonBackup,
  type JikuPassportState,
} from "../lib/habitCore.ts";
import { isNativeIosShell, postNativeMessage } from "../lib/nativeBridge.ts";
import { exportPassportCode, importPassportCode } from "../lib/passportStore.ts";
import {
  getSavedWaitlistJoin,
  submitJikuWaitlist,
  type WaitlistPlanInterest,
} from "../lib/waitlistClient.ts";

interface PassportModalProps {
  passport: JikuPassportState;
  onUpdatePassport: (next: JikuPassportState) => void;
  waitlistJoined?: boolean;
  onWaitlistJoined?: () => void;
}

export function PassportModal({
  passport,
  onUpdatePassport,
  waitlistJoined,
  onWaitlistJoined,
}: PassportModalProps) {
  const [nameInput, setNameInput] = useState(passport.displayName);
  const [importText, setImportText] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<"annual" | "monthly">("annual");
  const [proEmail, setProEmail] = useState("");
  const [proBusy, setProBusy] = useState(false);
  const [proError, setProError] = useState("");
  const [localJoined, setLocalJoined] = useState(() => Boolean(getSavedWaitlistJoin()));
  const proJoined = Boolean(waitlistJoined) || localJoined;

  const athleteIndex = computeAthleteIndex(passport);
  const native = isNativeIosShell();

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    onUpdatePassport({
      ...passport,
      displayName: nameInput.trim() || "Athlete",
      updatedAt: new Date().toISOString(),
    });
    setNotice("Athlete name saved ✓");
  }

  function handleCopyCode() {
    const code = exportPassportCode(passport);
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code).then(
        () => setNotice("JIKU1 Passport code copied ✓"),
        () => setNotice("Clipboard blocked — use JSON download instead."),
      );
    }
  }

  function handleImport() {
    const parsed = importPassportCode(importText);
    if (!parsed) {
      setNotice("Invalid JIKU1 Passport code or JSON.");
      return;
    }
    onUpdatePassport(parsed);
    setImportText("");
    setNotice("Passport restored ✓");
  }

  async function handleProWaitlist(e: React.FormEvent) {
    e.preventDefault();
    setProError("");
    setProBusy(true);
    const planInterest: WaitlistPlanInterest = native ? selectedPlan : "free_ios";
    const result = await submitJikuWaitlist({
      email: proEmail,
      source: "pro_card",
      planInterest,
      displayName: passport.displayName,
    });
    setProBusy(false);
    if (result.ok) {
      setLocalJoined(true);
      setProEmail("");
      setNotice("You're on the Day-1 iOS drop list ✓");
      onWaitlistJoined?.();
    } else {
      setProError(result.error ?? "Please enter a valid email address.");
    }
  }

  return (
    <section className="jk-panel jk-passport-panel" aria-label="Jiku Movement Passport and Pro Membership">
      <div className="jk-passport-top">
        <div className="jk-passport-head">
          <div className="jk-passport-title-wrap">
            <p className="jk-eyebrow">Portable Identity · Local Vault</p>
            <h2>Movement Passport</h2>
          </div>
          <div className="jk-index-badge tabular">
            <span className="jk-index-val">{athleteIndex}</span>
            <span className="jk-index-lbl">ATHLETE IDX</span>
          </div>
        </div>

        <form className="jk-passport-name-row" onSubmit={handleSaveName}>
          <label htmlFor="jk-athlete-name" className="jk-sr-only">Display name</label>
          <input
            id="jk-athlete-name"
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="jk-input jk-input-compact"
            placeholder="Your athlete name"
          />
          <button type="submit" className="jk-btn jk-btn-primary jk-btn-compact">
            Save Name
          </button>
        </form>

        <div className="jk-passport-grid tabular">
          <div className="jk-stat-tile"><span>Streak</span><strong>{passport.streak.currentStreak}d</strong></div>
          <div className="jk-stat-tile"><span>Best</span><strong>{passport.streak.bestStreak}d</strong></div>
          <div className="jk-stat-tile"><span>Rings</span><strong>{passport.triathlonRingsClosed}</strong></div>
          <div className="jk-stat-tile"><span>Shields</span><strong>{passport.streak.graceShields}</strong></div>
        </div>

        <div className="jk-passport-export-row">
          <button type="button" className="jk-btn jk-btn-secondary jk-btn-compact" onClick={handleCopyCode}>
            Copy JIKU1
          </button>
          <button
            type="button"
            className="jk-btn jk-btn-secondary jk-btn-compact"
            onClick={() => {
              downloadJsonBackup("jiku-passport", passport);
              setNotice("JSON backup downloaded ✓");
            }}
          >
            Export JSON
          </button>
        </div>

        <div className="jk-passport-restore">
          <label htmlFor="jk-import-code" className="jk-eyebrow">Restore (JIKU1 or JSON)</label>
          <div className="jk-passport-restore-row">
            <input
              id="jk-import-code"
              type="text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste JIKU1:... code"
              className="jk-input jk-input-compact"
            />
            <button type="button" className="jk-btn jk-btn-secondary jk-btn-compact" onClick={handleImport}>
              Restore
            </button>
          </div>
        </div>
      </div>

      <article className="jk-pro-card">
        <div className="jk-pro-head">
          <p className="jk-eyebrow">
            {native ? "Jiku Pro · Optional iOS Upgrade" : "Jiku for iOS · Coming Soon"}
          </p>
          <h3>Turn your TV into a 3-sport Wii — zero hardware</h3>
          <p className="jk-pro-copy">
            {native ? (
              <>Daily 3-sport play stays <strong>free forever</strong>.</>
            ) : (
              <>Daily 3-sport play stays <strong>free forever</strong>. No credit card, no spam.</>
            )}
          </p>
        </div>

        <ul className="jk-pro-benefits">
          <li>AirPlay 60 FPS TV mode (living-room big screen)</li>
          <li>Apple HealthKit active calorie &amp; move rings</li>
          <li>Full swing &amp; punch replay coaching archive</li>
        </ul>

        {native ? (
          <>
            <div className="jk-plan-toggle" role="radiogroup" aria-label="Choose Jiku Pro billing plan">
              <button
                type="button"
                role="radio"
                aria-checked={selectedPlan === "annual"}
                className={`jk-plan-option ${selectedPlan === "annual" ? "is-selected" : ""}`}
                onClick={() => setSelectedPlan("annual")}
              >
                <div className="jk-plan-row">
                  <strong>Annual · $49/yr</strong>
                  <span className="jk-plan-save">SAVE 49%</span>
                </div>
                <span className="jk-plan-sub tabular">$4.08/mo · 7-day free trial</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={selectedPlan === "monthly"}
                className={`jk-plan-option ${selectedPlan === "monthly" ? "is-selected" : ""}`}
                onClick={() => setSelectedPlan("monthly")}
              >
                <div className="jk-plan-row">
                  <strong>Monthly · $7.99/mo</strong>
                </div>
                <span className="jk-plan-sub">Cancel anytime · 7-day free trial</span>
              </button>
            </div>

            <ol className="jk-trial-timeline" aria-label="7-day trial timeline">
              <li>
                <span className="jk-trial-step">Day 0</span>
                <span>Full Jiku Pro unlocks instantly</span>
              </li>
              <li>
                <span className="jk-trial-step">Day 5</span>
                <span>Honest reminder before any charge</span>
              </li>
              <li>
                <span className="jk-trial-step">Day 7</span>
                <span className="tabular">
                  Billing begins ({selectedPlan === "annual" ? "$49/yr" : "$7.99/mo"})
                </span>
              </li>
            </ol>

            <div className="jk-pro-actions">
              <button
                type="button"
                className="jk-btn jk-btn-primary jk-btn-compact jk-pro-cta"
                onClick={() => {
                  const productId =
                    selectedPlan === "annual"
                      ? "com.jiku.sports.pro.yearly"
                      : "com.jiku.sports.pro.monthly";
                  const sent = postNativeMessage({
                    type: "requestProPurchase",
                    productId,
                  });
                  setNotice(
                    sent
                      ? "Opening Apple StoreKit checkout…"
                      : "StoreKit unavailable in this view.",
                  );
                }}
              >
                Start 7-Day Free Trial · {selectedPlan === "annual" ? "$49/yr" : "$7.99/mo"}
              </button>
              <button
                type="button"
                className="jk-btn jk-btn-secondary jk-btn-compact"
                onClick={() => {
                  const sent = postNativeMessage({ type: "presentAirPlayPicker" });
                  setNotice(sent ? "AirPlay picker opened." : "AirPlay requires Safari or the iOS app.");
                }}
              >
                AirPlay TV
              </button>
            </div>
          </>
        ) : proJoined ? (
          <div className="jk-waitlist-done jk-pro-joined">
            <span className="jk-waitlist-check" aria-hidden="true">✓</span>
            <span>You&apos;re on the Day-1 iOS drop list. You&apos;ll hear first.</span>
          </div>
        ) : (
          <form className="jk-pro-waitlist" onSubmit={handleProWaitlist}>
            <label htmlFor="jk-pro-waitlist-email" className="jk-sr-only">
              Email for free Day-1 iOS App Store launch waitlist
            </label>
            <input
              id="jk-pro-waitlist-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={proEmail}
              onChange={(e) => setProEmail(e.target.value)}
              placeholder="you@email.com"
              className="jk-input jk-input-compact"
            />
            <button
              type="submit"
              disabled={proBusy}
              className="jk-btn jk-btn-primary jk-btn-compact jk-pro-cta"
            >
              {proBusy ? "Saving…" : "Join Free iOS Waitlist"}
            </button>
          </form>
        )}
        {proError && <p className="jk-waitlist-error" role="alert">{proError}</p>}

        <div className="jk-legal-row">
          {native && (
            <>
              <button
                type="button"
                className="jk-legal-link"
                onClick={() => {
                  const sent = postNativeMessage({ type: "restorePurchases" });
                  setNotice(
                    sent
                      ? "Syncing StoreKit purchases…"
                      : "Restore Purchases runs inside the iOS Jiku Sports app.",
                  );
                }}
              >
                Restore Purchases
              </button>
              <span aria-hidden="true">·</span>
            </>
          )}
          <a
            href="https://jiku-boxing.vercel.app/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            className="jk-legal-link"
          >
            Privacy
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://jiku-boxing.vercel.app/terms.html"
            target="_blank"
            rel="noopener noreferrer"
            className="jk-legal-link"
          >
            Terms
          </a>
        </div>
      </article>

      {notice && <p className="jk-success jk-compact-notice">{notice}</p>}
    </section>
  );
}
