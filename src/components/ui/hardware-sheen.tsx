"use client";

import type { PointerEventHandler, ReactNode } from "react";
import { useRef } from "react";

interface HardwareCardProps {
  className?: string;
  children: ReactNode;
  "data-project"?: string;
  "data-ratio"?: string;
  "data-expanded"?: string;
}

export function HardwareCard({
  className = "",
  children,
  ...dataProps
}: HardwareCardProps) {
  const sheenRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove: PointerEventHandler<HTMLElement> = (event) => {
    if (event.pointerType !== "mouse") return;
    const sheen = sheenRef.current;
    if (!sheen) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    sheen.style.setProperty("--sx", `${x}px`);
    sheen.style.setProperty("--sy", `${y}px`);
  };

  return (
    <article
      className={`hardware-card ${className}`.trim()}
      onPointerMove={handlePointerMove}
      {...dataProps}
    >
      <span ref={sheenRef} className="hardware-sheen-layer" aria-hidden="true" />
      {children}
    </article>
  );
}
