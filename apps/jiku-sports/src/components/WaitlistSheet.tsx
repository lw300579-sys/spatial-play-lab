import { useEffect, useState } from "react";
import { markPostPlayPromptDismissed, submitJikuWaitlist } from "../lib/waitlistClient.ts";

interface WaitlistSheetProps {
  triggerReason: "header" | "post_play";
  displayName: string;
  alreadyJoined: boolean;
  onJoined: () => void;
  onClose: () => void;
}

export function WaitlistSheet({
  triggerReason,
  displayName,
  alreadyJoined,
  onJoined,
  onClose,
}: WaitlistSheetProps) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(alreadyJoined);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function handleDismiss() {
    if (triggerReason === "post_play") {
      markPostPlayPromptDismissed();
    }
    onClose();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const result = await submitJikuWaitlist({
      email,
      source: "hub_footer",
      planInterest: "free_ios",
      displayName,
    });
    setBusy(false);
    if (result.ok) {
      setDone(true);
      setEmail("");
      markPostPlayPromptDismissed();
      onJoined();
    } else {
      setError(result.error ?? "Please enter a valid email address.");
    }
  }

  const headline =
    triggerReason === "post_play"
      ? "Nice run! Get the Day-1 iOS App"
      : "Get the Day-1 iOS App + AirPlay TV Mode";

  return (
    <div
      className="jk-sheet-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleDismiss();
      }}
    >
      <div
        className="jk-waitlist-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="jk-waitlist-sheet-title"
      >
        <div className="jk-sheet-head">
          <div>
            <p className="jk-eyebrow">Early Access · Free Forever</p>
            <h2 id="jk-waitlist-sheet-title">{headline}</h2>
          </div>
          <button
            type="button"
            className="jk-sheet-close"
            onClick={handleDismiss}
            aria-label="Close iOS waitlist sheet"
          >
            ×
          </button>
        </div>

        {done ? (
          <div className="jk-sheet-done">
            <span className="jk-waitlist-check" aria-hidden="true">✓</span>
            <div>
              <strong>You&apos;re on the Day-1 iOS drop list.</strong>
              <p className="jk-waitlist-note">
                We&apos;ll email you the minute the App Store app &amp; AirPlay TV mode ship.
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="jk-waitlist-note">
              Web stays free with zero download. Leave your email and we&apos;ll ping you once when
              the native iOS App Store build &amp; living-room AirPlay TV mode go live.
            </p>
            <form className="jk-sheet-form" onSubmit={handleSubmit}>
              <label htmlFor="jk-sheet-waitlist-email" className="jk-sr-only">
                Email address for Day-1 iOS App Store launch
              </label>
              <input
                id="jk-sheet-waitlist-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="jk-input jk-input-compact"
              />
              <button
                type="submit"
                disabled={busy}
                className="jk-btn jk-btn-primary jk-sheet-submit"
              >
                {busy ? "Saving…" : "Notify Me on Launch Day"}
              </button>
            </form>
            {error && <p className="jk-waitlist-error" role="alert">{error}</p>}
          </>
        )}

        <button type="button" className="jk-sheet-dismiss-link" onClick={handleDismiss}>
          {done ? "Back to playing" : "Not now"}
        </button>
      </div>
    </div>
  );
}
