import type { JikuSportId } from "./habitCore.ts";

export interface JikuSportMeta {
  id: JikuSportId;
  title: string;
  dailyModeLabel: string;
  durationLabel: string;
  tagline: string;
  heroBadge: string;
  thumbUrl: string;
  metricUnit: string;
  sampleBestLabel: string;
  sampleBestScore: number;
  externalUrl: string;
  bundledPath: string;
  accent: string;
  supportsCameraFree: boolean;
}

export const JIKU_SPORTS: readonly JikuSportMeta[] = [
  {
    id: "boxing",
    title: "Jiku Boxing",
    dailyModeLabel: "Daily 90s",
    durationLabel: "90s",
    tagline: "1:1 glove tracking, slips & 3s KO replays.",
    heroBadge: "1:1 Gloves · 3s KO Replay",
    thumbUrl: "/thumbs/boxing.webp",
    metricUnit: "PTS",
    sampleBestLabel: "18,450 PTS",
    sampleBestScore: 18450,
    externalUrl: "https://jiku-boxing.vercel.app/?mode=daily_gauntlet",
    bundledPath: "/sports/boxing/index.html?mode=daily_gauntlet",
    accent: "#c8f06a",
    supportsCameraFree: true,
  },
  {
    id: "tennis",
    title: "Jiku Tennis",
    dailyModeLabel: "Daily Gauntlet",
    durationLabel: "7-pt",
    tagline: "60 FPS court rallies on Clay, Grass & Hard.",
    heroBadge: "60 FPS · Clay / Grass / Hard",
    thumbUrl: "/thumbs/tennis.webp",
    metricUnit: "MPH",
    sampleBestLabel: "128 MPH",
    sampleBestScore: 128,
    externalUrl: "https://artennisgame.vercel.app/?mode=gauntlet",
    bundledPath: "/sports/tennis/index.html",
    accent: "#c8f06a",
    supportsCameraFree: true,
  },
  {
    id: "baseball",
    title: "Jiku Baseball",
    dailyModeLabel: "Daily Derby",
    durationLabel: "10 outs",
    tagline: "Two-handed swings & 489 ft moonshots.",
    heroBadge: "489 FT Moonshots · 2-Hand Bat",
    thumbUrl: "/thumbs/baseball.webp",
    metricUnit: "FT",
    sampleBestLabel: "489 FT HR",
    sampleBestScore: 489,
    externalUrl: "https://ar-baseball.vercel.app/?mode=daily_derby",
    bundledPath: "/sports/baseball/index.html",
    accent: "#c8f06a",
    supportsCameraFree: true,
  },
];

export function getSportMeta(id: JikuSportId): JikuSportMeta {
  return JIKU_SPORTS.find((s) => s.id === id) ?? JIKU_SPORTS[0];
}
