"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useId, useRef } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy";
import { trackPortfolioEvent } from "@/lib/track-event";

interface QrModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  title: string;
}

export function QrModal({ open, onClose, url, title }: QrModalProps) {
  const { copied, copyError, copy } = useCopyToClipboard();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeIconRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) {
        dialog.showModal();
        trackPortfolioEvent("qr_open", title.toLowerCase());
      }
      requestAnimationFrame(() => {
        closeIconRef.current?.focus({ preventScroll: true });
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, title]);

  function handleDialogClose() {
    onClose();
    requestAnimationFrame(() => {
      previousFocusRef.current?.focus({ preventScroll: true });
    });
  }

  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url, text: `Play ${title} in your browser` });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    await copy(url);
  };

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="portfolio-dialog"
      onClose={handleDialogClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          dialogRef.current.close();
        }
      }}
    >
      <div className="dialog-header">
        <div>
          <p className="eyebrow" style={{ color: "var(--volt)" }}>
            Scan to launch · Opens in browser
          </p>
          <h2 id={titleId} className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
            {title}
          </h2>
        </div>
        <button
          ref={closeIconRef}
          type="button"
          className="dialog-close-icon"
          aria-label="Close QR dialog"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
      </div>

      <div className="p-6">
        <div className="mx-auto mb-4 flex aspect-square w-full max-w-[224px] items-center justify-center rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-white p-3">
          <QRCodeSVG
            value={url}
            size={196}
            bgColor="#FFFFFF"
            fgColor="#13221b"
            level="M"
            marginSize={3}
          />
        </div>

        <p className="mb-4 text-center font-mono text-xs leading-relaxed text-[var(--ink-muted)]">
          Point your phone camera here to open {title} directly.
        </p>

        <div className="flex flex-col gap-2">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full"
          >
            Open on this device
          </a>
          <button
            type="button"
            className="btn-secondary w-full"
            onClick={() => copy(url)}
          >
            {copied ? "Link copied" : "Copy product link"}
          </button>
          {copyError ? (
            <p role="status" className="text-center text-xs font-semibold text-[var(--terracotta)]">
              Copy was blocked. Open the product to copy its address from your browser.
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-secondary w-full" onClick={share}>
              Share
            </button>
            <button
              type="button"
              className="btn-secondary w-full"
              onClick={() => dialogRef.current?.close()}
            >
              Close
            </button>
          </div>
          <p className="mt-1 truncate text-center font-mono text-[0.65rem] text-[var(--ink-subtle)]">
            {url}
          </p>
        </div>
      </div>
    </dialog>
  );
}
