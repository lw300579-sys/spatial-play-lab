import type { SVGProps } from "react";

interface IconProps extends SVGProps<SVGSVGElement> {
  active?: boolean;
  size?: number;
}

function baseProps(size: number, active: boolean, props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: active ? 2.25 : 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    ...props,
  };
}

export function IconPlay({ active = false, size = 20, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <circle cx="12" cy="12" r="9" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.16 : 0} />
      <polygon
        points="10 8.5 16.5 12 10 15.5 10 8.5"
        fill={active ? "currentColor" : "none"}
      />
    </svg>
  );
}

export function IconTrophy({ active = false, size = 20, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path
        d="M7 4h10v5a5 5 0 0 1-10 0V4Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.2 : 0}
      />
      <path d="M7 6H4v1a3 3 0 0 0 3 3" />
      <path d="M17 6h3v1a3 3 0 0 1-3 3" />
    </svg>
  );
}

export function IconSpark({ active = false, size = 20, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="4"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.16 : 0}
      />
      <circle cx="9.5" cy="9.5" r="1.5" fill={active ? "currentColor" : "none"} />
      <path d="M20 15l-4.5-4.5L6 20" />
    </svg>
  );
}

export function IconPassport({ active = false, size = 20, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <rect
        x="4"
        y="3"
        width="16"
        height="18"
        rx="3"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.16 : 0}
      />
      <circle cx="12" cy="10" r="3" />
      <path d="M8 17c1.1-1.6 2.5-2.2 4-2.2s2.9.6 4 2.2" />
    </svg>
  );
}

export function IconBoxing({ active = false, size = 22, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <path
        d="M7 11V8a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v3a5 5 0 0 1-5 5H9a2 2 0 0 1-2-2v-3Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
      />
      <path d="M7 10H5.5A1.5 1.5 0 0 0 4 11.5v1A2.5 2.5 0 0 0 6.5 15H8" />
      <path d="M8.5 19h8" />
      <path d="M9.5 16v3M15.5 16v3" />
    </svg>
  );
}

export function IconTennis({ active = false, size = 22, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.16 : 0}
      />
      <path d="M5.6 6.2a8.5 8.5 0 0 1 0 11.6" />
      <path d="M18.4 6.2a8.5 8.5 0 0 0 0 11.6" />
    </svg>
  );
}

export function IconBaseball({ active = false, size = 22, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, active, rest)}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.16 : 0}
      />
      <path d="M7.2 5.4c1.6 2 2.2 4.2 2.2 6.6s-.6 4.6-2.2 6.6" strokeDasharray="2.2 2" />
      <path d="M16.8 5.4c-1.6 2-2.2 4.2-2.2 6.6s.6 4.6 2.2 6.6" strokeDasharray="2.2 2" />
    </svg>
  );
}

export function IconShare({ size = 16, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, false, rest)}>
      <path d="M12 3v12" />
      <path d="m7.5 7.5 4.5-4.5 4.5 4.5" />
      <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
    </svg>
  );
}

export function IconArrowRight({ size = 18, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, true, rest)}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function IconCheck({ size = 14, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, true, rest)}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
