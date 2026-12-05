const baseballStills = [
  {
    src: "/gameplay/baseball-pitch.webp",
    alt: "The pitcher throws a 72 mph curveball while the player holds a ready stance in the lower-left camera preview.",
    aspectRatio: "540/890",
    caption: "Read the curveball",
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
] as const;

export const gameplay = {
  baseball: {
    title: "Jiku Baseball",
    poster: baseballStills[0],
    stills: baseballStills,
    clip: "/gameplay/baseball.mp4",
    duration: 7,
    chapters: [
      { time: 2.3, label: "Read the curveball" },
      { time: 3.9, label: "Launch the 426 ft moonshot" },
      { time: 6.0, label: "Score +2 runs" },
    ],
    description: "Watch the player in the lower-left camera feed as the bat tracks the swing and launches a 426 ft two-run home run.",
    capture: "iPhone gameplay",
  },
  boxing: {
    title: "Jiku Boxing",
    poster: boxingStills[0],
    stills: boxingStills,
    clip: "/gameplay/boxing-iphone.mp4",
    duration: 7,
    chapters: [
      { time: 1, label: "See the first punch" },
      { time: 2.5, label: "Watch the slip and counter" },
      { time: 4.5, label: "See the knockdown" },
    ],
    description: "Watch the player in the lower-left camera feed as the gloves track, punches score, and a slip sets up the counter.",
    capture: "iPhone gameplay",
  },
} as const;

export type GameplayCapture = (typeof gameplay)[keyof typeof gameplay];

export function getFlagshipGameplay(slug: string) {
  if (slug === "jiku") return gameplay.boxing;
  if (slug === "jiku-baseball") return gameplay.baseball;
  return null;
}
