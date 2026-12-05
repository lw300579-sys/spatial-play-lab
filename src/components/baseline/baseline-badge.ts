import type { BaselineLicense } from "@/data/baseline-media";

export function licenseBadgeClass(license: BaselineLicense, surface: "dark" | "light" = "dark") {
  if (license === "cc0") {
    return surface === "dark" ? "baseline-pill baseline-pill-cc0" : "baseline-pill baseline-pill-cc0-light";
  }
  if (license === "technical-example") {
    return surface === "dark" ? "baseline-pill baseline-pill-tech" : "baseline-pill baseline-pill-tech-light";
  }
  return surface === "dark" ? "baseline-pill baseline-pill-tier" : "baseline-pill baseline-pill-tier-light";
}
