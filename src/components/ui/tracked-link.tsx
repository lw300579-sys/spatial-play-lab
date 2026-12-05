"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes, MouseEvent } from "react";

export type PortfolioEvent =
  | "case_study_open"
  | "live_product_open"
  | "contact_intent"
  | "resume_download"
  | "evidence_open";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  eventName: PortfolioEvent;
  eventTarget: string;
};

export function TrackedLink({
  eventName,
  eventTarget,
  onClick,
  href = "",
  download,
  target,
  ...props
}: TrackedLinkProps) {
  function sendEvent() {
    const body = JSON.stringify({
      event: eventName,
      target: eventTarget,
      path: window.location.pathname,
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/events",
        new Blob([body], { type: "application/json" }),
      );
      return;
    }

    void fetch("/api/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    });
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    sendEvent();
  }

  const isInternalRoute =
    href.startsWith("/") &&
    !href.endsWith(".pdf") &&
    !download &&
    target !== "_blank";

  if (isInternalRoute) {
    return <Link href={href} onClick={handleClick} {...props} />;
  }

  return (
    <a href={href} download={download} target={target} onClick={handleClick} {...props} />
  );
}
