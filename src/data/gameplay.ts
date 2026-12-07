const tennisStills = [
  {
    src: "/gameplay/tennis-rally.webp",
    alt: "Jiku Tennis on iPhone showing the player swinging in the lower-left camera preview as a 128 mph power serve scores PERFECT! +150.",
    aspectRatio: "540/890",
    caption: "128 mph serve & PERFECT! +150",
  },
  {
    src: "/captures/tennis-court.webp",
    alt: "The player hits a 56 mph drop shot in Jiku Tennis for GREAT! +100 against Rook.",
    aspectRatio: "540/890",
    caption: "56 mph drop shot against Rook",
  },
  {
    src: "/gameplay/tennis-match.webp",
    alt: "The player prepares a 92 mph topspin return in the lower-left camera preview leading into MATCH ON vs Rook.",
    aspectRatio: "540/890",
    caption: "92 mph topspin into match play",
  },
] as const;

const baseballStills = [
  {
    src: "/gameplay/baseball-pitch.webp",
    alt: "The pitcher throws a 72 mph curveball while the player holds a ready stance in the lower-left camera preview.",
    aspectRatio: "540/890",
    caption: "Read the incoming pitch",
  },
  {
    src: "/gameplay/baseball-moonshot.webp",
    alt: "The player finishes a right-handed swing in the lower-left camera preview as a 114 mph, 489-foot PERFECT! moonshot clears the center-field wall.",
    aspectRatio: "540/890",
    caption: "Crush a 114 mph · 489 ft moonshot",
  },
  {
    src: "/gameplay/baseball-contact.webp",
    alt: "The player finishes a swing in the lower-left camera preview as a 100 mph, 426-foot moonshot clears the outfield wall.",
    aspectRatio: "540/890",
    caption: "Launch a 426 ft moonshot",
  },
] as const;

const boxingStills = [
  {
    src: "/gameplay/boxing-iphone-punch.webp",
    alt: "The player throws a punch in the lower-left camera preview. The red glove connects with Sunny and the game awards 163 points.",
    aspectRatio: "540/890",
    caption: "A punch registers",
  },
  {
    src: "/gameplay/boxing-iphone-counter.webp",
    alt: "The player remains visible in the camera preview as Sunny recoils. The game confirms the slip and displays two counter scores.",
    aspectRatio: "540/890",
    caption: "A slip sets up the counter",
  },
  {
    src: "/gameplay/boxing-ko-replay.webp",
    alt: "Wide-angle KO Replay Ringside Cam captures a knockdown against Kenji while the player throws in the lower-left camera preview.",
    aspectRatio: "540/890",
    caption: "Ringside KO Replay vs Kenji",
  },
] as const;

export const gameplay = {
  tennis: {
    title: "Jiku Tennis",
    poster: tennisStills[0],
    stills: tennisStills,
    clip: "/gameplay/tennis.mp4",
    duration: 21.87,
    hasAudio: true,
    chapters: [
      { time: 0, label: "Warm-up rally & +150 PERFECT" },
      { time: 4.5, label: "Build rhythm to match point" },
      { time: 13.0, label: "56 mph drop shot & 66 mph slice" },
      { time: 19.0, label: "92 mph topspin into MATCH ON" },
    ],
    description:
      "Watch the player in the lower-left camera feed drive a 128 mph serve, 56 mph drop shot, and 92 mph topspin into live match play with full court audio.",
    capture: "iPhone gameplay · sound",
  },
  baseball: {
    title: "Jiku Baseball",
    poster: baseballStills[1],
    stills: baseballStills,
    clip: "/gameplay/baseball.mp4",
    duration: 20.57,
    hasAudio: true,
    chapters: [
      { time: 0, label: "Read the 74 mph fastball" },
      { time: 2.0, label: "Launch a 443 ft PERFECT! blast" },
      { time: 9.5, label: "Crush a 114 mph · 489 ft moonshot" },
      { time: 16.5, label: "Go back-to-back 423 ft" },
    ],
    description:
      "Watch the player in the lower-left camera feed square up fastballs for three straight moonshots up to 489 ft with live bat cracks and crowd audio.",
    capture: "iPhone gameplay · sound",
  },
  boxing: {
    title: "Jiku Boxing",
    poster: boxingStills[0],
    stills: boxingStills,
    clip: "/gameplay/boxing-iphone.mp4",
    duration: 23.57,
    hasAudio: true,
    chapters: [
      { time: 0, label: "Work body & head combos vs Kenji" },
      { time: 7.0, label: "Slip right into a 2.5× knockdown" },
      { time: 14.0, label: "Chain Fever combos to Down 3" },
      { time: 19.5, label: "Wide-angle KO Replay & fight card" },
    ],
    description:
      "Watch the player in the lower-left camera feed box Kenji with real punch and crowd audio: slip into 2.5× counters and finish with Ringside KO Replay.",
    capture: "iPhone gameplay · sound",
  },
} as const;

export type GameplayCapture = (typeof gameplay)[keyof typeof gameplay];

export function getFlagshipGameplay(slug: string) {
  if (slug === "jiku") return gameplay.boxing;
  if (slug === "jiku-tennis") return gameplay.tennis;
  if (slug === "jiku-baseball") return gameplay.baseball;
  return null;
}
