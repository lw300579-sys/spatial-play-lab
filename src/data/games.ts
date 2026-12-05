import { METRICS } from "./metrics";

export type TechSpec = string;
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
  tagline: "Camera-first products powered by movement",
  email: "aswerd2@gmail.com",
  currentFocus:
    "Available for product engineering and applied computer vision work where software has to understand the physical world.",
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
      "Browser AR and court-side coaching where your body drives the session.",
  },
  {
    id: "hands-learn",
    label: "Hands & language",
    description:
      "Computer vision that checks handshape and motion for learning, not sport.",
  },
  {
    id: "browser-arcade",
    label: "Browser arcade",
    description:
      "Desktop-friendly games that do not need a camera. Still built for feel and timing.",
  },
];

/** Concrete product proof shown before implementation detail. */
export const projectProofById: Record<string, ProjectProof> = {
  "jiku-tennis": {
    built:
      "Body-tracked browser tennis with Clay, Grass, and Hard surface physics, signed down-the-line steering, and adaptive Boss Matt AI.",
    changed:
      "Unclamped Magnus spin compensation, added portrait frustum clamping, dynamic 8x segmentation freshness, signed down-the-line timing, and venue bounce physics.",
    impact:
      "Measured 60/60 FPS (17.0ms p95, 0 hitches) on physical iPhone hardware; 166/166 automated Vitest cases verify every trajectory and AI branch.",
    validation: [METRICS.catalogCounts.tennisTests, "60/60 FPS · 17.0ms p95", "Clay/Grass/Hard surfaces"],
  },
  "jiku-boxing": {
    built:
      "A standalone camera-controlled boxing game landing directly on Fight Setup alongside Glovework drills, sharing the pose/camera worker layer with Jiku Fitness.",
    changed:
      "Unified cosmetic reach inside LiveGloveTracking, reduced standalone dist/ from 235 MB to 40 MB, and added high/low guard rotation, poise/daze, 2-punch combos, and 3s KO replay.",
    impact:
      "Preserves r23 continuous 1:1 glove feel and zero-dwell double-jab recall across 464/464 automated tests and 23/23 standalone service tests.",
    validation: ["464/464 automated tests", "235 MB → 40 MB standalone dist", "r23 iPhone feel preserved"],
  },
  "jiku-fitness": {
    built:
      "A camera training system for posture assessment, weekly programming, push-ups, and pull-ups, sharing its on-device MediaPipe pose worker with standalone Jiku Boxing.",
    changed:
      "Assessment, Plan & history, timed rep phases, full-body confidence gates, and tracking-loss recovery were rebuilt around explicit legible states.",
    impact:
      "A lost landmark or finished set no longer leaves the athlete guessing whether the session is still running.",
    validation: [METRICS.catalogCounts.fitnessQuickScan, "Timed rep phases", "Tracking-loss recovery"],
  },
  "form-pickleball": {
    built:
      "Side-view biomechanics coaching and endline court analysis with shot events, debriefs, player DNA, and drill recommendations.",
    changed:
      "Capture modes, shot types, metrics, debrief coverage, and the new wall-target workflow now share complete typed mappings.",
    impact:
      "Every supported workflow reaches a useful explanation instead of dropping data between capture and coaching.",
    validation: [METRICS.catalogCounts.formTests, METRICS.catalogCounts.formE2E, "Mode-aware analysis"],
  },
  "ar-baseball": {
    built:
      "A dual Camera + Tap three-inning baseball game with pitching, 3-station swept barrel contact, runners, fielding outcomes, and Boss Matt.",
    changed:
      "Recentered the bat sweet spot onto X = 0.00m, added a 16-slot 120Hz latency-compensated coyote buffer, lowered Rookie Sunny thresholds, and added Early/Late timing feedback.",
    impact:
      "Dead-center swings grade PERFECT (29 deg launches) with 0% stationary false positives across 250k simulated at-bats while Rookie–Boss difficulty scales smoothly.",
    validation: ["34/34 source tests", "250k seeded outcomes", "3-inning + extras rules"],
  },
  "ar-slicer": {
    built:
      "A hand-tracked slicing game with combos, bombs, particle feedback, daily challenges, and on-device vision.",
    changed:
      "The camera is isolated from WebGL, startup and stream interruptions recover cleanly, and quality now steps down under sustained load.",
    impact:
      "A renderer or model problem can no longer silently replace the player with a black screen.",
    validation: [METRICS.catalogCounts.slicerTests, "Independent camera layer", "Bounded settlement"],
  },
  "asl-hero": {
    built:
      "A paced ASL lesson loop that evaluates handshape and motion with geometric rules plus a learned-model fallback.",
    changed:
      "MediaPipe and ONNX assets are self-hosted, and the lesson, server-inference, and final decision paths are exercised together.",
    impact:
      "Core lessons no longer depend on a third-party runtime CDN, making repeat sessions faster and more dependable.",
    validation: [METRICS.catalogCounts.aslGestures, METRICS.catalogCounts.aslReplays, "Decision-path tests"],
  },
  "arcade-runner": {
    built:
      "A one-input arcade runner with procedural courses, unlockable skins, replay data, and shareable ghost challenges.",
    changed:
      "Course generation is seeded and pure, render-time randomness is gone, and death, restart, and frame-loop state are guarded.",
    impact:
      "The same seed now means the same course, so scores and ghost races can be compared fairly.",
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
    lastVerified: "2026-12-05",
    verificationLabel: "166/166 Vitest + production build verified; 60/60 FPS (17.0ms p95) Nov 23 iPhone capture",
    techSpecs: [
      "MediaPipe Pose Worker",
      "120Hz Surface Ballistics",
      "React-Three-Fiber",
      "Adaptive Boss AI",
      "Pass & Play",
    ],
    placement: "matrix",
    liveUrl: JIKU_TENNIS_URL,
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
    lastVerified: "2026-12-05",
    verificationLabel: "464/464 automated tests + 23/23 service tests; standalone dist cut 235 MB → 40 MB",
    techSpecs: [
      "MediaPipe Pose Worker",
      "Three.js + R3F",
      "Planar Contact + KO Replay",
      "Glovework Drills",
    ],
    placement: "matrix",
    liveUrl: JIKU_BOXING_URL,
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
      "Two capture modes share the same pipeline: Decision mode for side-angle pose coaching, and Court Cam from the endline. Background subtraction, object detection, and audio fusion pin swing events to wrist velocity peaks, then place trajectories on a court model for heatmaps that map to real space instead of abstract joint charts.",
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
    lastVerified: "2026-12-05",
    verificationLabel: "34/34 tests + 250k sim verified (X = 0.00m sweet spot, 0% stationary hits). Hardware QA queued",
    techSpecs: [
      "React-Three-Fiber",
      "Custom 120Hz Ballistics & Swept Arc",
      "16-Slot Coyote Buffer · Camera + Tap",
    ],
    placement: "matrix",
    liveUrl: AR_BASEBALL_URL,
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
      "A geometric template engine scores 3D handshapes and motion paths first, including awkward cases like reverse-axis paths, depth squashing, and wrist gaps. When templates are uncertain, a 400-class ONNX WLASL model acts as fallback. Failed attempts flow into Firestore telemetry so hitboxes get tighter over time instead of staying frozen to the first draft.",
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
      "Broadcast video is easy to watch and surprisingly hard to measure. The camera moves, the zoom changes, players overlap, and a few pixels near the far baseline represent a very different real distance than the same pixels near the camera. I wanted to turn that moving picture into a stable model of the point: where every athlete was, how far they moved, which space was open, and what options were available next.\n\nThe system rebuilds the court beneath the video, projects tracked movement into real court coordinates, and keeps the video, data, and 3D replay synchronized on one timeline. Instead of only reporting that a player hit a forehand, it can show the movement that created the forehand, the recovery that followed it, and the next decision that recovery made possible—or took away.",
    caseStudySections: [
      {
        step: "01",
        title: "Start with footage teams already have",
        body:
          "The input can be a normal HD or 4K broadcast feed. The pipeline finds the court, players, ball, and body landmarks frame by frame. There is no wearable setup and no requirement to film the match again from a fixed research camera.",
      },
      {
        step: "02",
        title: "Hold the court still while the camera moves",
        body:
          "Court lines become the measuring frame. When the broadcast camera pans, tilts, or zooms, the system continually re-locks the image to known court geometry. That converts screen pixels into real positions and distances instead of treating the television frame as a flat map.",
      },
      {
        step: "03",
        title: "Turn movement into usable measurements",
        body:
          "Once the geometry is stable, each player path can be measured in court space. The timeline surfaces distance covered, acceleration, recovery time, spacing, workload, and repeated movement patterns. A coach can move from a broad match view down to the exact frames behind one difficult recovery.",
      },
      {
        step: "04",
        title: "Replay the decision, not just the shot",
        body:
          "A synchronized Three.js court recreates the point in 3D. It shows the position a player actually chose, a stronger recovery position based on the available angles, and a range of likely next shots. The prediction is presented as a set of possibilities—not a fake claim that sport has one certain answer.",
      },
      {
        step: "05",
        title: "Find the pattern and share the evidence",
        body:
          "An analyst can search in ordinary language for moments such as long defensive recoveries, late contact after extended rallies, or repeated attacks into one zone. The result links back to the relevant clips and can be turned into a scouting view or a one-click PDF dossier for a coach or athlete.",
      },
    ],
    caseStudyQuestions: [
      "How far did each player really travel during the point?",
      "Did the player recover to the best space, or leave the next court open?",
      "Which shot options were available from that body position?",
      "Where does movement quality start to drop during long rallies?",
      "Which patterns repeat under pressure, not just across the whole match?",
      "Can I jump directly to every clip that supports the conclusion?",
    ],
    challenges: [
      "Keeping one trustworthy court coordinate system through broadcast pans, zooms, cuts, and partial line occlusion.",
      "Combining noisy player, ball, and body detections without letting one bad frame create impossible speed or distance.",
      "Projecting more than 30,000 telemetry frames quickly enough for scrubbing and comparison to feel immediate.",
      "Rendering smooth 60 FPS skeletal and court replays without creating garbage or stalling the browser.",
      "Predicting several realistic next-shot paths while communicating uncertainty instead of presenting one guess as fact.",
      "Turning dense spatial data into plain-English search results and scouting reports a coach can use immediately.",
    ],
    requirements: "Broadcast HD/4K Feed · GPU Accelerated Inference · Real-Time WebSockets",
    availabilityLabel: "R&D case study · public demo in progress",
    privacyNote: "Production retention, deletion, and model-transmission policy must be defined before identifiable footage is used.",
    lastVerified: "2026-09-26",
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
          "Produces a distribution of plausible next shots from court position and striker movement instead of forcing one brittle prediction.",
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
    liveUrl: null,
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
