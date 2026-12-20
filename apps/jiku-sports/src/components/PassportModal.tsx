import { useState } from "react";
import {
  computeAthleteIndex,
  downloadJsonBackup,
  type JikuPassportState,
} from "../lib/habitCore.ts";
import { isNativeIosShell, postNativeMessage } from "../lib/nativeBridge.ts";
import { exportPassportCode, importPassportCode } from "../lib/passportStore.ts";

interface PassportModalProps {
  passport: JikuPassportState;
  onUpdatePassport: (next: JikuPassportState) => void;
}

export function PassportModal({ passport, onUpdatePassport }: PassportModalProps) {
  const [nameInput, setNameInput] = useState(passport.displayName);
  const [importText, setImportText] = useState("");
  const [notice, setNotice] = useState("");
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
        <div>
          <p className="jk-eyebrow">Jiku Pro · Optional Membership</p>
          <h3>Take Jiku to the Living Room TV</h3>
          <p className="jk-muted jk-small jk-pro-copy">
            Daily seeds &amp; export stay <strong>free forever</strong>. Pro adds AirPlay TV,
            Apple HealthKit rings, and full coaching archives.
          </p>
        </div>
        <div className="jk-pro-actions">
          <button
            type="button"
            className="jk-btn jk-btn-primary jk-btn-compact jk-pro-cta"
            onClick={() => {
              const sent = postNativeMessage({
                type: "requestProPurchase",
                productId: "com.jiku.sports.pro.yearly",
              });
              setNotice(
                sent
                  ? "Opening Apple StoreKit checkout…"
                  : "Preview mode: $49/yr ($7.99/mo) unlocks inside the iOS Jiku Sports app.",
              );
            }}
          >
            {native ? "Upgrade · $49/yr" : "Pro · $49/yr"}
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
        <div className="jk-legal-row">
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
