import { METRICS } from "./metrics";

export type TechSpec = string;
export const JIKU_SPORTS_URL = "https://jiku-sports.vercel.app/";
export const JIKU_FITNESS_URL = "https://posture-app-six.vercel.app/";
export const JIKU_BOXING_URL = "https://jiku-boxing.vercel.app/";
export const JIKU_GLOVEWORK_URL = `${JIKU_BOXING_URL}gloves.html`;
export const JIKU_TENNIS_URL = "https://artennisgame.vercel.app/";
export const AR_BASEBALL_URL = "https://ar-baseball.vercel.app/";

export type ProjectPlacement = "matrix" | "case-study";

export type AccentTone = "coral" | "cobalt" | "lawn" | "ochre";

/** Launch UX: camera titles prefer QR on desktop; link titles open in-tab. */
export type LaunchMode = "camera" | "link";

export type ProjectGroupId = "camera-play" | "hands-learn" | "browser-arcade";

export interface ProjectGroup {
  id: ProjectGroupId;
  label: string;
  description: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  narrative: string;
  spatialMechanics: string;
  challenges: string[];
  requirements: string;
  availabilityLabel: string;
  privacyNote: string;
  lastVerified: string;
  verificationLabel: string;
  techSpecs: TechSpec[];
  placement: ProjectPlacement;
  group: ProjectGroupId;
  launchMode: LaunchMode;
  cameraFreePlay?: boolean;
  liveUrl: string | null;
  extraUrls?: { label: string; url: string }[];
  preview: {
    caption?: string;
    screenshot?: string;
    src: string;
    alt: string;
    aspectRatio: `${number}/${number}`;
    type: "image" | "video" | "gif";
  };
  caseStudyGallery?: {
    src: string;
    alt: string;
    aspectRatio: `${number}/${number}`;
    caption?: string;
  }[];
  caseStudySections?: {
    step: string;
    title: string;
    body: string;
  }[];
  caseStudyQuestions?: string[];
  techDetails?: {
    label: string;
    explanation: string;
  }[];
  accent: AccentTone;
  glyph?: string;
  status?: "live" | "prototype" | "archived";
  year?: string;
}

export interface ProjectProof {
  built: string;
  changed: string;
  impact: string;
  validation: string[];
}

export const SITE = {
  name: "Ari Swerdlow",
  shortName: "AS",
  tagline: "Camera-first games, training tools, and match analysis",
  email: "aswerd2@gmail.com",
  currentFocus:
    "Available for product engineering and applied computer vision roles.",
  socials: [
    { label: "X", href: "https://x.com/2Swerdy" },
    {
      label: "GitHub",
      href: "https://github.com/lw300579-sys",
    },
  ],
} as const;

export const projectGroups: ProjectGroup[] = [
  {
    id: "camera-play",
    label: "Camera sports & play",
    description:
      "Browser AR and court-side coaching driven by body movement.",
  },
  {
    id: "hands-learn",
    label: "Hands & language",
    description:
      "Computer vision checking handshape and motion for ASL lessons.",
  },
  {
    id: "browser-arcade",
    label: "Browser arcade",
    description:
      "Desktop-friendly arcade timing games with no camera required.",
  },
];

/** Concrete product proof shown before implementation detail. */
export const projectProofById: Record<string, ProjectProof> = {
  "jiku-tennis": {
    built:
      "3D browser tennis with Clay, Grass, and Hard surface physics, timing-based shot placement, and adaptive Boss Matt AI.",
    changed:
      "Removed spin clamping on topspin and slice, added portrait bezel clamping, dynamic segmentation cadence, and surface-specific bounce physics.",
    impact:
      "Runs at a locked 60 FPS (17.0ms p95, 0 hitches) on physical iPhone hardware, with 169 automated tests covering trajectories and AI branches.",
    validation: [METRICS.catalogCounts.tennisTests, "60/60 FPS · 17.0ms p95", "Clay, Grass, and Hard surfaces"],
  },
  "jiku-boxing": {
    built:
      "A standalone camera-controlled boxing game launching straight into Fight Setup alongside Glovework drills, sharing the pose worker with Jiku Fitness.",
    changed:
      "Unified glove reach tracking, cut standalone bundle size from 235 MB to 40 MB, and added high/low guard rotation, poise breaks, 2-punch combos, and 3-second KO replays.",
    impact:
      "Keeps continuous 1:1 wrist tracking and instant double-jab recall across 468 automated tests and 23 standalone service tests.",
    validation: ["468 automated tests", "235 MB → 40 MB standalone build", "Continuous 1:1 wrist tracking"],
  },
  "jiku-fitness": {
    built:
      "A browser trainer for posture assessment, weekly programming, push-ups, and pull-ups, sharing an on-device pose worker with Jiku Boxing.",
    changed:
      "Rebuilt posture assessment, weekly plans, timed rep phases, confidence gates, and tracking-loss recovery around clear session states.",
    impact:
      "A dropped landmark or finished set pauses cleanly so the athlete always knows whether the workout is active.",
    validation: [METRICS.catalogCounts.fitnessQuickScan, "Timed rep phases", "Tracking-loss recovery"],
  },
  "form-pickleball": {
    built:
      "Side-view biomechanics coaching and endline court analysis with shot events, debriefs, and drill recommendations.",
    changed:
      "Unified capture modes, shot types, metrics, debrief coverage, and the wall-target workflow onto shared typed mappings.",
    impact:
      "Every supported capture angle reaches a complete coaching debrief without dropping shot data between stages.",
    validation: [METRICS.catalogCounts.formTests, METRICS.catalogCounts.formE2E, "Mode-aware analysis"],
  },
  "ar-baseball": {
    built:
      "A dual Camera and Tap three-inning baseball game with pitching, swept barrel contact, fielding outcomes, and Boss Matt.",
    changed:
      "Recentered the bat sweet spot, added a 16-slot 120Hz timing buffer, tuned Rookie Sunny difficulty, and added Early/Late swing cues.",
    impact:
      "Square swings grade PERFECT (29-degree launches) with 0% stationary false hits across 250k simulated at-bats.",
    validation: ["36/36 source tests", "250k seeded outcomes", "Full 3-inning rules"],
  },
  "ar-slicer": {
    built:
      "A hand-tracked slicing game with combos, bombs, particle breakups, and on-device vision.",
    changed:
      "Isolated the camera feed from WebGL, added clean stream recovery, and stepped visual quality down automatically under load.",
    impact:
      "A renderer or model hiccup can no longer leave the player staring at a blank screen.",
    validation: [METRICS.catalogCounts.slicerTests, "Isolated camera layer", "Bounded recovery"],
  },
  "asl-hero": {
    built:
      "A paced ASL lesson loop that scores handshape and motion with geometric rules and a learned fallback model.",
    changed:
      "Self-hosted MediaPipe and ONNX runtimes and tested the lesson, server-inference, and final decision paths together.",
    impact:
      "Core lessons load locally with zero third-party runtime CDN dependency, making repeat practice faster and more reliable.",
    validation: [METRICS.catalogCounts.aslGestures, METRICS.catalogCounts.aslReplays, "End-to-end decision tests"],
  },
  "arcade-runner": {
    built:
      "A one-input arcade runner with procedural courses, skins, replays, and shareable ghost challenges.",
    changed:
      "Made course generation pure and deterministic, removed render-time randomness, and guarded death and restart states.",
    impact:
      "Identical seeds produce identical courses, making scores and ghost races directly comparable.",
    validation: [METRICS.catalogCounts.orbitapSeeds, METRICS.catalogCounts.orbitapRng, "Lint + production build"],
  },
};

/** Live playable titles, grouped for scanning */
export const matrixGames: PortfolioProject[] = [
  {
    id: "jiku-tennis",
    title: "Jiku Tennis",
    glyph: "🎾",
    year: "2025",
    group: "camera-play",
    launchMode: "camera",
    narrative:
      "Swing your arm to rally an AI rival. Climb a five-rival ladder or take turns with a friend on one phone.",
    spatialMechanics:
      "Everything runs on-device in a mobile browser at 60/60 FPS (17.0ms p95, 0 hitches). MediaPipe pose drives a virtual racket through a 1-Euro smoother and signed timing steer (early pulls sharp cross-court, late drives down the line). Paris Clay (0.82 restitution), London Grass (0.67 restitution), and Flushing Hard tune bounce height and skid, while Champion Boss Matt tracks your last 4 returns to shift positioning.",
    challenges: [
      "Smoothing noisy MediaPipe joints without killing responsiveness",
      "Mapping signed contact timing to both cross-court and down-the-line angles",
      "Keeping locked 60/60 FPS (17.0ms p95) on mid-range mobile SoCs",
      "Differentiating Clay, Grass, and Hard surface bounces cleanly",
    ],
    requirements: "Portrait phone · Camera or Tap Mode",
    cameraFreePlay: true,
    availabilityLabel: "Live demo · best on phone",
    privacyNote: "Pose inference runs on-device for the core play loop; camera permission is requested only after launch.",
    lastVerified: "2026-12-06",
    verificationLabel: "169/169 Vitest + production build verified; 60/60 FPS (17.0ms p95) + iPhone reel",
    techSpecs: [
      "MediaPipe Pose Worker",
      "120Hz Surface Ballistics",
      "React-Three-Fiber",
      "Adaptive Boss AI",
      "Pass & Play",
    ],
    placement: "matrix",
    liveUrl: JIKU_TENNIS_URL,
    extraUrls: [{ label: "Jiku Sports (3-in-1 App)", url: JIKU_SPORTS_URL }],
    preview: {
      src: "/captures/tennis-court.webp",
      caption: "iPhone gameplay · live camera",
      alt: "Jiku Tennis on iPhone showing the player swinging in the lower-left camera preview as a 56 mph drop shot scores GREAT! +100 against Rook.",
      aspectRatio: "540/890",
      type: "image",
    },
    accent: "lawn",
    status: "live",
  },
  {
    id: "jiku-boxing",
    title: "Jiku Boxing",
    glyph: "🥊",
    year: "2026",
    group: "camera-play",
    launchMode: "camera",
    narrative:
      "Standalone camera-first boxing arcade with Title Bouts, Mitt Flow, Daily 90s, and Glovework drills. Shares the on-device pose worker with Jiku Fitness.",
    spatialMechanics:
      "Runs on its own standalone entry (jiku-boxing.vercel.app) directly on Fight Setup using the shared MediaPipe Web Worker and Three.js ring. Each camera glove tracks its own wrist through guard, lowering, hooks, body shots, and recall, while slips cancel incoming rival attacks to open counter windows.",
    challenges: [
      "Continuous wrist-to-glove tracking without awarding guard movement",
      "Readable slip/duck counter windows across 15–60 fps mobile cameras",
      "Root-URL pose worker preflight so tracking warms while choosing a rival",
      "Sharing the MediaPipe runtime and Glovework cache without Fitness UI clutter",
    ],
    requirements: "Camera or Tap Mode · Standalone ring + Glovework",
    cameraFreePlay: true,
    availabilityLabel: "Live standalone game · best on phone",
    privacyNote: "Core pose inference runs on-device; raw camera frames never leave the browser.",
    lastVerified: "2026-12-06",
    verificationLabel: "468/468 automated tests + 23/23 service tests; standalone dist cut 235 MB → 40 MB",
    techSpecs: [
      "MediaPipe Pose Worker",
      "Three.js + R3F",
      "Planar Contact + KO Replay",
      "Glovework Drills",
    ],
    placement: "matrix",
    liveUrl: JIKU_BOXING_URL,
    extraUrls: [{ label: "Jiku Sports (3-in-1 App)", url: JIKU_SPORTS_URL }],
    preview: {
      src: "/gameplay/boxing-iphone-punch.webp",
      caption: "iPhone gameplay · standalone",
      alt: "Jiku Boxing on iPhone showing the player throwing a punch in the camera preview as the red glove scores against Sunny.",
      aspectRatio: "540/890",
      type: "image",
    },
    accent: "coral",
    status: "live",
  },
  {
    id: "jiku-fitness",
    title: "Jiku Fitness",
    glyph: "💪",
    year: "2025",
    group: "camera-play",
    launchMode: "camera",
    narrative:
      "Posture assessment, weekly training plans, guided mobility, push-ups, and pull-ups—built on the same on-device pose engine as Jiku Boxing.",
    spatialMechanics:
      "Front-photo posture assessment, live Quick Scan checks, and timed calisthenics rep machines share one on-device MediaPipe worker and local storage history. Confidence gates downgrade uncertain reps rather than miscounting.",
    challenges: [
      "Timed full-body push-up and pull-up phase detection with confidence gates",
      "Self-hosted MediaPipe worker startup and offline cache recovery",
      "Connecting posture assessment results directly to weekly training plans",
      "Recovering cleanly from tracking interruptions without dropping session state",
    ],
    requirements: "Camera for live workouts · Photo upload for posture assessment",
    cameraFreePlay: true,
    availabilityLabel: "Live demo · phone or desktop",
    privacyNote: "Core pose inference runs on-device; raw camera frames are not required to leave the browser.",
    lastVerified: "2026-11-30",
    verificationLabel: "Plan & history and Assessment browser checks at 320, 390, and 1440 pixels",
    techSpecs: [
      "Pose Worker",
      "Quick Scan Assessment",
      "Rep State Machines",
      "Offline Voice Coach",
    ],
    placement: "matrix",
    liveUrl: JIKU_FITNESS_URL,
    preview: {
      src: "/captures/jiku-plan.webp",
      caption: "Plan & history",
      alt: "Jiku Fitness shows the next training session and the weekly schedule.",
      aspectRatio: "390/844",
      type: "image",
    },
    accent: "coral",
    status: "live",
  },
  {
    id: "form-pickleball",
    title: "Form: Pickleball Coach",
    glyph: "🥒",
    year: "2025",
    group: "camera-play",
    launchMode: "camera",
    narrative:
      "A pickleball coach that reads your swing from court video and turns it into clear, useful feedback. Use a side view to work on form or an endline view to study placement.",
    spatialMechanics:
      "Two capture modes share one pipeline: Decision mode for side-angle pose coaching, and Court Cam from the endline. Background subtraction, object detection, and audio fusion pin swing events to wrist velocity peaks, placing trajectories directly on a 2D court map.",
    challenges: [
      "Fusing pose + YOLO + audio for exact swing event timing",
      "Dual-mode capture (Decision vs Court Cam) without UX thrash",
      "Kalman tracking through occlusion and motion blur",
      "Court heatmaps grounded to real spatial placements",
    ],
    requirements: "Webcam or phone · Side or endline angle",
    availabilityLabel: "Validated prototype · camera or upload",
    privacyNote: "Capture and analysis modes can differ; review the product’s in-context policy before using identifiable footage.",
    lastVerified: "2026-11-30",
    verificationLabel: "Recording flow and browser onboarding checks",
    techSpecs: [
      "MediaPipe 33-Landmark",
      "YOLOv8n + EfficientDet",
      "Webcam/CV",
      "Kalman Filter Tracking",
    ],
    placement: "matrix",
    liveUrl: "https://pickleball-coach-three.vercel.app/",
    preview: {
      src: "/captures/form-debrief.webp",
      caption: "Sample debrief",
      alt: "Form’s sample debrief shows a Decision IQ score and suggests a reset drill.",
      aspectRatio: "560/820",
      type: "image",
    },
    accent: "ochre",
    status: "live",
  },
  {
    id: "ar-baseball",
    title: "Jiku Baseball",
    glyph: "⚾",
    year: "2025",
    group: "camera-play",
    launchMode: "camera",
    narrative:
      "Three innings, a rival club, and your real swing. Read the pitch, time your contact, and put the ball into the gaps.",
    spatialMechanics:
      "Step into view and swing your hands like a bat. The game reads the motion, keeps contact forgiving, and rewards timing and placement with fielding plays, extra-base hits, and home runs.",
    challenges: [
      "Reading an intentional swing without reacting to camera jitter",
      "Keeping contact generous while rewarding better timing",
      "Making fielding outcomes feel earned and easy to read",
      "Running pose tracking, physics, and the stadium smoothly on a phone",
    ],
    requirements: "Camera or Tap / Space · Upper body in view for camera play",
    cameraFreePlay: true,
    availabilityLabel: "Live demo · best on phone",
    privacyNote: "Pose inference runs in the browser; the core batting loop does not require uploading camera frames.",
    lastVerified: "2026-12-06",
    verificationLabel: "36/36 tests + 250k sim verified (recentered sweet spot, 0% stationary hits) + iPhone reel",
    techSpecs: [
      "React-Three-Fiber",
      "Custom 120Hz Ballistics & Swept Arc",
      "16-Slot Coyote Buffer · Camera + Tap",
    ],
    placement: "matrix",
    liveUrl: AR_BASEBALL_URL,
    extraUrls: [{ label: "Jiku Sports (3-in-1 App)", url: JIKU_SPORTS_URL }],
    preview: {
      src: "/gameplay/baseball-contact.webp",
      caption: "iPhone gameplay · 426 ft HR",
      alt: "Jiku Baseball on iPhone showing the player in the lower-left camera preview as a 100 mph, 426-foot home run clears the wall.",
      aspectRatio: "540/890",
      type: "image",
    },
    accent: "coral",
    status: "live",
  },
  {
    id: "ar-slicer",
    title: "AR Slicer",
    glyph: "🗡️",
    year: "2025",
    group: "camera-play",
    launchMode: "camera",
    narrative:
      "A fast camera game where your hands become blades. Slice fruit, dodge bombs, build combos, and chase your best run as the pace climbs.",
    spatialMechanics:
      "Three.js and React-Three-Fiber drive procedural targets and particle destruction while the player moves through the scene. Ghost replays and floating score feedback keep the loop readable when the camera and hands are both busy.",
    challenges: [
      "Hit detection that stays fair while the player is moving",
      "Particle breakups that do not tank the frame",
      "Ghost replays aligned to live motion",
      "Readable feedback in a busy AR overlay",
    ],
    requirements: "Camera or pointer · Standing space for camera play",
    cameraFreePlay: true,
    availabilityLabel: "Live demo · best on phone",
    privacyNote: "Hand and person inference runs on-device for the game loop; camera recovery remains visible and user-controlled.",
    lastVerified: "2026-11-30",
    verificationLabel: "Browser and synthetic checks. Physical iPhone acceptance is pending",
    techSpecs: [
      "Three.js",
      "React-Three-Fiber",
      "Procedural Generation",
      "Particle Shaders",
    ],
    placement: "matrix",
    liveUrl: "https://ar-fruit-slicer-orpin.vercel.app/",
    preview: {
      src: "/captures/slicer-action.webp",
      caption: "Live slice · pointer mode",
      alt: "AR Slicer mid-round showing a glowing blade trail slicing an orange in half for +10 points at score 30.",
      aspectRatio: "390/844",
      type: "image",
    },
    accent: "ochre",
    status: "live",
  },
  {
    id: "asl-hero",
    title: "ASL Hero",
    glyph: "🤟",
    year: "2025",
    group: "hands-learn",
    launchMode: "camera",
    narrative:
      "Watch a sign guide, then practice the handshape and motion with your camera. You can open the guide while the camera is getting ready.",
    spatialMechanics:
      "A geometric template engine scores 3D handshapes and motion paths first, catching reverse-axis paths, depth squashing, and wrist gaps. When templates are uncertain, a 400-class ONNX WLASL model acts as fallback, and failed attempts feed telemetry to tighten hitboxes.",
    challenges: [
      "Geometric templates vs. ML fallback without false rejects",
      "Depth squashing & wrist-gap edge cases in real rooms",
      "ONNX inference latency inside a lesson UI frame budget",
      "Telemetry flywheel that improves hitboxes from failures",
    ],
    requirements: "Camera · Good lighting · Front-facing hands",
    availabilityLabel: "Live learning prototype · camera required",
    privacyNote: "Hand tracking runs in the browser. Fallback recognition and capture telemetry can send derived landmarks to a server.",
    lastVerified: "2026-11-30",
    verificationLabel: "Browser lesson and demo checks. Fluent-signer camera testing is pending",
    techSpecs: [
      "MediaPipe Hand/Pose Landmarks",
      "Next.js 16",
      "ONNX WLASL Model",
      "Geometric Template Engine",
    ],
    placement: "matrix",
    liveUrl: "https://asl-web-fawn.vercel.app/lesson?id=basics-1",
    preview: {
      src: "/captures/asl-guide.webp",
      caption: "In-app sign guide",
      alt: "The animated Sign Guide for HELLO shows the hand near the temple and labels the outward movement.",
      aspectRatio: "1040/1104",
      type: "image",
    },
    accent: "cobalt",
    status: "live",
  },
  {
    id: "arcade-runner",
    title: "Orbitap",
    glyph: "🏃",
    year: "2025",
    group: "browser-arcade",
    launchMode: "link",
    narrative:
      "Tap to swing through the gaps. Chase a personal best, play the daily seeded course, or challenge a friend to race your ghost.",
    spatialMechanics:
      "Not camera AR. Input is a simple tap or click mapped to a jump/crest action while the course scrolls under you. Procedural spacing and rising speed do the difficulty work, so the craft problem is readability and fairness rather than pose tracking.",
    challenges: [
      "Obstacle spacing that stays fair as speed climbs",
      "One-input control that still feels expressive",
      "Readable risk at a glance on a small screen",
      "Session length that invites \"one more run\" without grinding",
    ],
    requirements: "Desktop or phone browser · No camera",
    cameraFreePlay: true,
    availabilityLabel: "Live demo · no camera",
    privacyNote: "No camera or microphone access is required for play.",
    lastVerified: "2026-11-30",
    verificationLabel: "Production browser launch check",
    techSpecs: ["Canvas / Web game loop", "Procedural course", "Touch + click"],
    placement: "matrix",
    liveUrl: "https://arcadegame-kappa.vercel.app/",
    preview: {
      src: "/captures/orbitap-action.webp",
      caption: "Live run · gate approach",
      alt: "Orbitap mid-run showing the orbiting twin orbs with cyan and amber trails approaching a green wireframe gate.",
      aspectRatio: "420/520",
      type: "image",
    },
    accent: "cobalt",
    status: "live",
  },
];

/** Deep-dive case studies */
export const caseStudies: PortfolioProject[] = [
  {
    id: "project-citadel",
    title: "Baseline OS: Film-Anchored Spatial Sports OS",
    glyph: "📡",
    year: "2025 – 2026",
    group: "camera-play",
    launchMode: "link",
    narrative:
      "I built a sports analysis system that turns ordinary match footage into a measured, searchable 3D record of what happened on the court. It is designed to give coaches useful spatial and tactical answers without asking an athlete to wear a sensor or a team to install a special camera rig.",
    spatialMechanics:
      "Broadcast video is easy to watch and hard to measure. Cameras pan and zoom, players cross paths, and pixels near the far baseline cover far more real court distance than pixels near the lens. Reconstructing court geometry beneath the video lets tracked movement live in real meters.\n\nThe workspace keeps source film, court coordinates, metrics, and 3D replay locked to one timeline so a coach can inspect the positioning that created a forehand, the recovery step, and the open court angles.",
    caseStudySections: [
      {
        step: "01",
        title: "Start with footage teams already have",
        body:
          "Input can be an ordinary HD or 4K broadcast feed. The pipeline detects court lines, players, ball, and pose frame by frame with no wearables or fixed research cameras.",
      },
      {
        step: "02",
        title: "Hold the court still while the camera moves",
        body:
          "Visible court lines act as a continuous calibration frame. As the broadcast camera pans or zooms, homography locks screen pixels back into regulation court meters.",
      },
      {
        step: "03",
        title: "Turn movement into usable measurements",
        body:
          "With court geometry stabilized, each player path yields distance covered, acceleration, recovery time, and spacing across the match.",
      },
      {
        step: "04",
        title: "Replay tactical choices in 3D",
        body:
          "A synchronized Three.js court compares where a player recovered with the angle-of-bisection position and shows a distribution of likely next shots.",
      },
      {
        step: "05",
        title: "Find patterns and export signed reports",
        body:
          "Analysts search in plain English for long defensive recoveries or late contact, jump straight to supporting frames, and export a signed match dossier.",
      },
    ],
    caseStudyQuestions: [
      "How far did each player really travel during the point?",
      "Did the player recover to the best space, or leave the next court open?",
      "Which shot options were available from that body position?",
      "Where does movement quality start to drop during long rallies?",
      "Which patterns repeat under pressure across key points?",
      "Can I jump directly to every clip that supports the conclusion?",
    ],
    challenges: [
      "Keeping one trustworthy court coordinate system through broadcast pans, zooms, cuts, and partial line occlusion.",
      "Combining noisy player, ball, and body detections without letting one bad frame create impossible speed or distance.",
      "Projecting more than 30,000 telemetry frames quickly enough for scrubbing and comparison to feel immediate.",
      "Rendering smooth 60 FPS skeletal and court replays without creating garbage or stalling the browser.",
      "Predicting several realistic next-shot paths while communicating uncertainty honestly.",
      "Turning dense spatial data into plain-English search results and scouting reports a coach can use immediately.",
    ],
    requirements: "Broadcast HD/4K Feed · GPU Accelerated Inference · Real-Time WebSockets",
    availabilityLabel: "Live interactive web app (Tennis + Basketball 5v5 + 3D Stage)",
    privacyNote: "Production retention, deletion, and model-transmission policy must be defined before identifiable footage is used.",
    lastVerified: "2026-12-20",
    verificationLabel: "77 tests + implementation review",
    techSpecs: [
      "Monocular Homography (CRLB)",
      "Three.js 3D Digital Twin",
      "Next-Shot Diffusion Model",
      "Angle-of-Bisection Kinematics",
      "FastAPI + TimescaleDB",
      "WebSockets / Live Telemetry",
    ],
    techDetails: [
      {
        label: "Monocular homography + CRLB",
        explanation:
          "Maps a single moving camera view onto known court dimensions, while tracking how trustworthy that calibration is.",
      },
      {
        label: "Three.js 3D digital twin",
        explanation:
          "Replays the point on a clean virtual court so spacing, recovery paths, and player relationships are easier to see.",
      },
      {
        label: "Next-shot diffusion model",
        explanation:
          "Produces a distribution of plausible next shots from court position and striker movement to show open options.",
      },
      {
        label: "Angle-of-bisection kinematics",
        explanation:
          "Estimates the recovery position that best balances the opponent's available shot angles, then compares it with the path the player took.",
      },
      {
        label: "FastAPI + TimescaleDB",
        explanation:
          "Runs the analysis services and stores time-indexed tracking data so long matches remain fast to query and scrub.",
      },
      {
        label: "WebSockets + live telemetry",
        explanation:
          "Streams new measurements and replay state into the workspace without forcing the analyst to refresh or wait for a full export.",
      },
    ],
    placement: "case-study",
    liveUrl: "https://baseline-os-app.vercel.app/matches",
    preview: {
      src: "/media/screenshots/11_cc0_before_after_hardcourt_banner.png",
      screenshot: "/media/screenshots/03_cc0_hardcourt_workspace.png",
      caption: "CC0 Before / After · Raw footage vs. Baseline OS CV tracking",
      alt: "50/50 split comparison of raw CC0 hard-court footage and Baseline OS live CV tracking overlays",
      aspectRatio: "1280/720",
      type: "image",
    },
    caseStudyGallery: [
      {
        src: "/media/screenshots/03_cc0_hardcourt_workspace.png",
        alt: "Baseline OS workspace running the 60 fps CC0 hard-court demo with epistemic gate sidebar",
        aspectRatio: "2880/1800",
        caption: "Baseline OS Workspace · 60 fps CC0 match playback, Synced Frame Clock & Epistemic Gate",
      },
    ],
    accent: "cobalt",
    status: "live",
  },
];

export const allProjects: PortfolioProject[] = [
  ...matrixGames,
  ...caseStudies,
];

export function getProjectById(id: string): PortfolioProject | undefined {
  return allProjects.find((p) => p.id === id);
}

export function getProjectsByGroup(groupId: ProjectGroupId): PortfolioProject[] {
  return matrixGames.filter((p) => p.group === groupId);
}
