import type { CaptureStill } from "@/components/media/capture-stage";
import { BASELINE_SCREENSHOTS, BASELINE_WORKFLOW_STEPS } from "./baseline-media";
import { AR_BASEBALL_URL, JIKU_BOXING_URL, JIKU_TENNIS_URL, type AccentTone } from "./games";
import { METRICS } from "./metrics";

export type FlagshipSlug = "jiku" | "jiku-tennis" | "jiku-baseball" | "baseline-os";

export interface FlagshipCaseStudy {
  slug: FlagshipSlug;
  productId: string;
  title: string;
  label: string;
  thesis: string;
  summary: string;
  outcome: string;
  role: string;
  team: string;
  timeframe: string;
  maturity: string;
  privacy: string;
  availability: string;
  lastVerified: string;
  verificationScope: string;
  updatedAt: string;
  accent: AccentTone;
  preview: CaptureStill;
  media: CaptureStill[];
  liveUrl: string | null;
  technologies: string[];
  proof: {
    value: string;
    label: string;
    detail: string;
    measuredAt: string;
    method: string;
  }[];
  problem: string;
  built: string;
  system: {
    step: string;
    title: string;
    body: string;
  }[];
  leadDecision: {
    title: string;
    explanation: string;
    verification: string;
  };
  decisions: {
    title: string;
    body: string;
  }[];
  limitations: string[];
  nextMove: string;
}

export const flagshipCaseStudies: FlagshipCaseStudy[] = [
  {
    slug: "jiku",
    productId: "jiku-boxing",
    title: "Jiku Boxing",
    label: "Embodied training",
    thesis: "A standalone camera-controlled boxing game built on the Jiku Fitness pose engine.",
    summary:
      "Jiku Boxing ships as its own standalone game (with Glovework drills) landing straight on Fight Setup, while sharing the on-device MediaPipe pose worker and recovery architecture with Jiku Fitness (posture assessment, weekly plans, push-ups, and pull-ups). The product work is not just recognizing motion—it is building a session that recovers when tracking gets messy and still gives the athlete a clear beginning, middle, and end.",
    outcome:
      "A standalone camera-first boxing arcade and shared training engine with explicit rounds, planned rest, results, tracking-loss recovery, and rep-quality state machines.",
    role:
      "Product design, interaction engineering, pose integration, game systems, and release validation",
    team: "Independent product build",
    timeframe: "2025–2026",
    maturity: "Live standalone game + shared Jiku Fitness engine",
    privacy: "Camera inference runs on-device; raw camera frames are not required for the core loop.",
    availability: "Live standalone demo · camera required · best on phone",
    lastVerified: "2026-12-06",
    verificationScope:
      "468/468 automated tests, 23/23 standalone service tests, and 40 MB standalone dist build; live iPhone gameplay reel with KO Replay",
    updatedAt: "2026-12-06",
    accent: "coral",
    preview: {
      src: "/gameplay/boxing-iphone-punch.webp",
      alt: "Jiku Boxing on iPhone showing the player throwing a punch in the camera preview as the red glove scores against Sunny.",
      aspectRatio: "540/890",
      caption: "Jiku Boxing · iPhone standalone gameplay",
    },
    media: [
      {
        src: "/gameplay/boxing-iphone-punch.webp",
        alt: "The player throws a punch in the camera preview while the red glove connects with Sunny and awards 163 points.",
        aspectRatio: "540/890",
        caption: "Live camera glove tracking & planar contact",
      },
      {
        src: "/gameplay/boxing-iphone-counter.webp",
        alt: "The player slips an incoming swing in the camera preview as Sunny recoils and two counter crits register.",
        aspectRatio: "540/890",
        caption: "Slip-to-counter window in Title Bout",
      },
    ],
    liveUrl: JIKU_BOXING_URL,
    technologies: [
      "MediaPipe pose",
      "Unified LiveGloveTracking",
      "Three.js",
      "Poise & 2-punch rival combos",
      "90-frame KO Replay",
    ],
    proof: [
      METRICS.jikuBoxing.coldStartup,
      METRICS.jikuBoxing.cachedStartup,
      METRICS.jikuBoxing.bundle,
      METRICS.jikuBoxing.tests,
      METRICS.jikuBoxing.occupancy,
    ],
    problem:
      "Camera fitness fails quickly when the product treats pose detection as the whole experience. Real sessions include low-confidence joints, temporary tracking loss, intentional rest, delayed targets, and users who cannot tell whether the game is still running. Those failure states feel like judgment from the product, even when the real problem is a noisy camera pipeline.",
    leadDecision: {
      title: "Score the contact the player sees.",
      explanation: "I made Boxing score a deliberate punch as soon as the glove crosses an open target on screen. The opponent and gloves still render in 3D. On a slip, the rival’s attack gives way to a brief counter opening.",
      verification: "The player-approved iPhone build set the feel reference. A controlled replay checked that each glove follows its own wrist through guard, lowering, occlusion, and return, with zero credit for guard movement. The iPhone clip shows a player’s movement, the in-game gloves, and scoring feedback together.",
    },
    built:
      "I separated Jiku Boxing into a direct standalone entry (jiku-boxing.vercel.app) landing straight on Fight Setup alongside Glovework drills, while sharing the MediaPipe pose worker and recovery layer with Jiku Fitness. Target phrases use a liveness watchdog rather than one fragile timer chain, and Fitness push-up/pull-up machines pair timed phases with confidence gates.",
    system: [
      {
        step: "01",
        title: "Establish a trustworthy body signal",
        body:
          "Pose confidence, landmark freshness, and tracking loss are treated as product state. The athlete receives a recoverable pause instead of an unexplained miss.",
      },
      {
        step: "02",
        title: "Separate rhythm from recovery",
        body:
          "Intentional spaces between combinations remain part of the workout rhythm. A separate watchdog intervenes only when the phrase queue has actually stalled.",
      },
      {
        step: "03",
        title: "Make every round legible",
        body:
          "Round, rest, completion, and results are explicit transitions. Finishing the final round cannot leave the athlete in a visually frozen arena.",
      },
      {
        step: "04",
        title: "Count movement quality, not an angle",
        body:
          "Rep state machines use body alignment, confidence, phase timing, range, and tracking recovery to distinguish complete, partial, and unverified movement.",
      },
    ],
    decisions: [
      {
        title: "Recovery is part of game feel",
        body:
          "A watchdog should repair a genuine stall without deleting the quiet beats that make combinations readable.",
      },
      {
        title: "Time beats frame counts",
        body:
          "Phase dwell is measured in milliseconds so a rep means the same thing on a slow phone and a fast one.",
      },
      {
        title: "Uncertain input stays uncertain",
        body:
          "Low-confidence landmarks pause or downgrade the judgment instead of being promoted into a successful rep.",
      },
    ],
    limitations: [
      "The current validation is engineering evidence, not a measured retention or training-outcome study.",
      "Handedness, reach calibration, and long-session device endurance still need broader real-device coverage.",
      "Progression remains more score- and volume-led than quality-led.",
      "Session history and trend views are not yet a complete training program.",
    ],
    nextMove:
      "Run an on-device iPhone Safari check across Title Bout high/low guard transitions, Elena and Boss Matt 2-punch combos, the 3s KO replay, and unified Mitt Flow gloves, then capture an updated KO replay clip.",
  },
  {
    slug: "jiku-tennis",
    productId: "jiku-tennis",
    title: "Jiku Tennis",
    label: "Court physics & camera AR",
    thesis: "Locked 60/60 FPS camera tennis with surface-differentiated bounces and signed timing aim.",
    summary:
      "Jiku Tennis turns a portrait phone camera into a full 3D singles court: early swings pull sharp cross-court, late swings paint the line, Paris Clay bounces higher and slows down, London Grass skids fast and low, and Boss Matt adapts to your last four shots.",
    outcome:
      "A 60/60 FPS, 17.0ms p95 mobile AR tennis loop verified across 169/169 automated Vitest cases with unclamped Magnus ballistics, portrait frustum safety, and adaptive AI.",
    role: "Game design, pose tracking pipeline, 120Hz ballistics, surface physics, AI architecture, and automated verification",
    team: "Independent product build",
    timeframe: "2025–2026",
    maturity: "Live product with verified 60/60 FPS phone telemetry",
    privacy: "Pose inference runs on-device; camera frames never leave the browser.",
    availability: "Live demo · Camera or Tap · best on phone",
    lastVerified: "2026-12-06",
    verificationScope: "Nov 23 iPhone telemetry (60/60 FPS, 17.0ms p95, 0 hitches) + 169/169 Vitest & Dec 5 iPhone gameplay capture",
    updatedAt: "2026-12-06",
    accent: "lawn",
    preview: {
      src: "/gameplay/tennis-rally.webp",
      alt: "Jiku Tennis on iPhone showing the player swinging in the lower-left camera preview as a 128 mph power serve scores PERFECT! +150.",
      aspectRatio: "540/890",
      caption: "128 mph serve · PERFECT! +150 (iPhone)",
    },
    media: [
      {
        src: "/gameplay/tennis-rally.webp",
        alt: "Jiku Tennis on iPhone showing a 128 mph power serve and PERFECT! +150 return with live lower-left camera preview.",
        aspectRatio: "540/890",
        caption: "128 mph power serve · PERFECT! +150",
      },
      {
        src: "/captures/tennis-court.webp",
        alt: "Jiku Tennis iPhone gameplay frame showing a 56 mph drop shot scoring GREAT! +100 against Rook.",
        aspectRatio: "540/890",
        caption: "56 mph drop shot · 60/60 FPS on iPhone",
      },
      {
        src: "/gameplay/tennis-match.webp",
        alt: "Jiku Tennis iPhone gameplay transitioning from warm-up into MATCH ON vs Rook.",
        aspectRatio: "540/890",
        caption: "Warm-up graduation into live match play",
      },
    ],
    liveUrl: JIKU_TENNIS_URL,
    technologies: [
      "MediaPipe Pose Worker",
      "1-Euro Hand Smoother",
      "120Hz Magnus & Surface Physics",
      "Signed Down-the-Line Aim",
      "Adaptive Boss Matt AI",
    ],
    proof: [
      METRICS.jikuTennis.fps,
      METRICS.jikuTennis.p95,
      METRICS.jikuTennis.tests,
    ],
    leadDecision: {
      title: "Match ballistics to the court surface and player timing.",
      explanation:
        "I replaced flat bounce constants and unsigned swing angles with venue-specific surface restitution (Paris Clay 0.82, London Grass 0.67), unclamped Magnus topspin/slice compensation, portrait bezel clamping, and a signed timing angle so late forehands genuinely paint down the line.",
      verification:
        "Nov 23 on-device iPhone telemetry confirmed locked 60/60 FPS at 17.0ms p95 with 0 hitches; 169/169 Vitest cases verify Magnus math, portrait clamping, surface trajectories, and Boss Matt's 4-shot circular tracker; the Dec 5 iPhone clip captures warm-up graduation, drop shots, and 92 mph topspin.",
    },
    problem:
      "Mobile AR tennis feels floaty when ball physics clamps heavy spin, bounces balls off narrow phone bezels, or ignores where the player timed contact relative to the body.",
    built:
      "I wired computeBallisticVel for spinX across [-1.5, 5.0], clamped Endless/Gauntlet/Ghost shots inside portrait frustums, scaled segmentation freshness to 8x pose frame cadence (min 350ms), tightened stationary blocks to 0.28x radius capped at GOOD, and built a zero-GC AdaptiveShotTracker for Boss Matt.",
    system: [
      {
        step: "01",
        title: "Keep render and pose decoupled at 60/60 FPS",
        body: "Pose inference and body segmentation run in Web Workers while the R3F court steps physics in fixed 1/120s increments with zero per-frame allocations.",
      },
      {
        step: "02",
        title: "Translate real timing into court geometry",
        body: "computeGroundstrokeAimVx maps early timing01 cross-court and crosses zero smoothly for down-the-line strikes, while computeVerticalAssistVy caps assist velocity at +/-6.0 m/s.",
      },
      {
        step: "03",
        title: "Differentiate venue surfaces",
        body: "Paris Clay (0.82 restitution, 0.80 paceRetention, 1.25x spin kick) and London Grass (0.67 restitution, 1.00 paceRetention) alter both live bounces and AI prediction.",
      },
      {
        step: "04",
        title: "Adapt to player habits",
        body: "Boss Matt records your last 4 placements into a fixed-size Float32Array ring buffer, shading his split-step recovery toward your favored corner and attacking open space.",
      },
    ],
    decisions: [
      {
        title: "Keep portrait phones inside the bezels",
        body: "Clamping Endless, Gauntlet, and Ghost lateral targets to [-0.78, +0.78] when viewport aspect < 0.7 ensures every ball stays trackable on a handheld iPhone.",
      },
      {
        title: "Require motion for winners",
        body: "Shrinking stationary sweetSpotBlock from 0.62 to 0.28x racket radius capped at GOOD prevents statue blocking while keeping emergency saves fair.",
      },
      {
        title: "Guard mid-match resume",
        body: "Keying welcome audio and rival taunts on match session identity stops Help screens and tab resumes from replaying opening lines mid-rally.",
      },
    ],
    limitations: [
      "The current iPhone reel captures Flushing Hard vs Rook; a dedicated multi-venue reel contrasting Paris Clay bounce height and London Grass skid vs Boss Matt is queued next.",
    ],
    nextMove:
      "Record a multi-surface iPhone comparison reel across Paris Clay, London Grass, and Boss Matt's adaptive counter-targeting.",
  },
  {
    slug: "jiku-baseball",
    leadDecision: {
      title: "Build the swing around both hands.",
      explanation: "I use the two wrists to establish the grip and recognize a continuous swing path. The pitcher waits for a ready stance. A small timing allowance gives a deliberate swing a fair chance at contact.",
      verification: "The rendered camera-input replay completes calibration, one swing, a fair hit, and the next pitch, and its false-swing probes cover a twitch, vertical aim, and a backswing. The iPhone clip shows the player’s swing in the corner camera, the in-game bat, and the 426-foot home run result together.",
    },
    productId: "ar-baseball",
    title: "Jiku Baseball",
    label: "Camera-first game",
    thesis: "A Wii-like baseball game that starts from a URL.",
    summary:
      "Jiku Baseball reads a real two-handed swing from an ordinary phone camera, then carries that action through contact, fielding, runners, rival scoring, and a complete three-inning game. The hard part is making generous contact feel earned rather than automatic.",
    outcome:
      "A deterministic three-inning baseball loop in which pitches wait for the camera, pose, calibration, and swing system to be ready.",
    role:
      "Game design, pose-driven interaction, swing detection, physics integration, simulation, and release validation",
    team: "Independent product build",
    timeframe: "2025–2026",
    maturity: "Live product prototype",
    privacy: "Pose inference runs in the browser; the core batting loop does not require uploading camera frames.",
    availability: "Live demo · camera required · best on phone",
    lastVerified: "2026-12-05",
    verificationScope: "Live iPhone gameplay clip plus production browser and scripted camera replay checks",
    updatedAt: "2026-12-05",
    accent: "ochre",
    preview: {
      src: "/gameplay/baseball-contact.webp",
      alt: "Jiku Baseball on iPhone showing the player finishing a swing in the lower-left camera preview as a 100 mph, 426-foot moonshot clears the outfield wall.",
      aspectRatio: "540/890",
      caption: "426 ft moonshot during iPhone gameplay",
    },
    media: [
      {
        src: "/gameplay/baseball-ready.webp",
        alt: "The player holds a ready batting stance in the lower-left camera preview with BODY LOCKED · SWING READY active.",
        aspectRatio: "540/890",
        caption: "Get set",
      },
      {
        src: "/gameplay/baseball-contact.webp",
        alt: "The player completes the swing in the lower-left camera preview as MOONSHOT! 426 FT! and 100 MPH · 33° · 426 FT appear.",
        aspectRatio: "540/890",
        caption: "Launch a 426 ft moonshot",
      },
      {
        src: "/gameplay/baseball-follow.webp",
        alt: "Runners cross the plate for +2 RUNS! while the player stays framed in the lower-left camera preview.",
        aspectRatio: "540/890",
        caption: "Score +2 runs",
      },
    ],
    liveUrl: AR_BASEBALL_URL,
    technologies: [
      "MediaPipe pose",
      "React Three Fiber",
      "Custom 120Hz ballistics & swept arc",
      "16-slot coyote buffer",
      "Seeded simulation",
    ],
    proof: [
      METRICS.arBaseball.simulations,
      METRICS.arBaseball.innings,
      METRICS.arBaseball.tests,
    ],
    problem:
      "A pose-driven bat can look convincing while responding to the wrong signal. The first implementation smoothed motion so aggressively that real swings nearly disappeared, and render-frame duplication made the detector reason about stale input. A stationary or jittering bat could be easier to recognize than the committed motion the player intended.",
    built:
      "I moved detection onto fresh camera inference frames, corrected the timestamp units, combined wrist and grip tracking for occlusion resilience, and added explicit T-pose calibration, dominant-hand selection, camera retry, and tracking-loss recovery before competitive pitches begin. Contact now considers body-normalized velocity and a coherent path instead of a single noisy threshold.",
    system: [
      {
        step: "01",
        title: "Calibrate the person, not the room",
        body:
          "A clean T-pose establishes body scale, reach, dominant hand, and readiness before a live pitch is released; a timed fallback is labeled as a default profile rather than measured calibration.",
      },
      {
        step: "02",
        title: "Track a resilient two-hand signal",
        body:
          "Multiple wrist and grip estimates reduce the chance that one occluded joint freezes the bat or turns noise into intent.",
      },
      {
        step: "03",
        title: "Recognize a path, not a spike",
        body:
          "Fresh inference timestamps, normalized velocity, direction, and coherent travel establish that the player committed to a swing.",
      },
      {
        step: "04",
        title: "Carry contact through a whole game",
        body:
          "Seeded rules turn timing and placement into fielding, runners, runs, rival pressure, and a deterministic ending.",
      },
    ],
    decisions: [
      {
        title: "Pitches wait for readiness",
        body:
          "The pitcher does not begin simply because the page loaded. Camera, pose, calibration, and the swing system must all be ready.",
      },
      {
        title: "Forgiveness is bounded",
        body:
          "Contact assists timing without allowing a stationary bat or incoherent camera jitter to produce a hit.",
      },
      {
        title: "Simulation protects the loop",
        body:
          "Seeded outcomes make rare state-machine failures reproducible and expose distributions that a few manual at-bats would miss.",
      },
    ],
    limitations: [
      "The current bat presentation is driven by a reliable detected grip path, not a literal reconstruction of every part of a physical bat.",
      "Left/right-handed calibration, torso rotation, personal strike-zone scaling, and pitch identity still need current-build physical-device evidence.",
      "The product has engineering validation, but not yet broad usability data across bodies, rooms, clothes, and camera distances.",
      "Fielding and replay cameras can make cause-and-effect clearer after very large contact.",
    ],
    nextMove:
      "Run the BB01–BB04 physical-device protocol across handedness and room setups, then use measured onset latency, sustained frame time, recovery behavior, and thermal evidence to choose the next tuning or code-splitting change.",
  },
  {
    slug: "baseline-os",
    leadDecision: {
      title: "Keep every insight anchored to the source film.",
      explanation:
        "Baseline OS places the video frame, ITF court wireframe, Near/Far pose overlays, windowed Parquet telemetry, and grounded SQL citations on a shared timeline—separating Tier 0 observable measurements from Tier 1 self-supervised views.",
      verification:
        "Recorded CC0 hard-court demos, a 25.4-second full platform reel, and 12 live workspace captures show every stage end to end without claiming holdout tracking accuracy or automated line-calling.",
    },
    productId: "project-citadel",
    title: "Baseline OS",
    label: "Spatial Sports OS",
    thesis: "A film-anchored Spatial Sports OS built from ordinary match video.",
    summary:
      "Baseline OS turns ordinary hard-court and broadcast match video into observable court geometry, WASB ball trajectories, Near/Far pose overlays, windowed Zstd Parquet telemetry, grounded SQL film search (Ask Your Film), and HMAC-SHA256 signed provenance exports.",
    outcome:
      "A film-anchored Spatial Sports OS spanning video intake, live CV tracking, a 23.77m × 10.97m 2D tactical surface, windowed Parquet inspection, grounded SQL citations, 2D projected kinematics, and signed provenance exports.",
    role:
      "Product architecture, analysis UX, computer-vision pipeline design, Parquet/SQL data systems, provenance export, and evaluation",
    team: "Independent research and product build",
    timeframe: "2025–2026",
    maturity: "Working Spatial Sports OS prototype with CC0 demo footage and signed provenance exports",
    privacy:
      "Local/edge processing and BYO-Camera RTSP intake are supported; production retention, deletion, and model-transmission policies must be published per club deployment.",
    availability: "CC0 video demos & live Baseline OS workspace captures · R&D case study",
    lastVerified: "2026-12-02",
    verificationScope:
      "CC0 hard-court CV demos, full platform reel, live workspace captures, and local automated tests; independent holdout accuracy benchmarks remain separate",
    updatedAt: "2026-12-02",
    accent: "cobalt",
    preview: {
      src: BASELINE_SCREENSHOTS.cc0Banner.src,
      alt: BASELINE_SCREENSHOTS.cc0Banner.alt,
      aspectRatio: BASELINE_SCREENSHOTS.cc0Banner.aspectRatio,
      caption: BASELINE_SCREENSHOTS.cc0Banner.caption,
    },
    media: BASELINE_WORKFLOW_STEPS.map((step) => ({
      src: step.src,
      alt: step.alt,
      aspectRatio: step.aspectRatio,
      caption: step.caption,
    })),
    liveUrl: null,
    technologies: [
      "ITF Court Registration",
      "WASB Ball Tracking",
      "Windowed Zstd Parquet",
      "Grounded SQL (Ask Your Film)",
      "HMAC-SHA256 Provenance",
      "BYO-Camera RTSP Edge",
    ],
    proof: [
      METRICS.baselineOs.tests,
      METRICS.baselineOs.timelineFrames,
      METRICS.baselineOs.sharedTimeline,
    ],
    problem:
      "Match footage is easy to watch and hard to audit. Moving cameras distort pixel distances, monolithic JSON tracking dumps stall browser scrubbing, and opaque AI summaries invent tactical claims that cannot be traced back to the film.",
    built:
      "I built Baseline OS around strict epistemic boundaries: observable CV overlays (ITF court wireframe, WASB ball trail, Near/Far pose skeletons, and Court Radar), on-demand 151-frame Zstd Parquet slices, deterministic Ask Your Film SQL queries with zero unverified claims, 2d_projected kinematics disclosures, HMAC-SHA256 signed export bundles, cross-match player identity, and RTSP/QR club edge provisioning.",
    system: [
      {
        step: "01",
        title: "Register the court and label uncertainty",
        body:
          "Visible court lines anchor an ITF court wireframe to regulation 23.77m × 10.97m geometry, while the workspace surfaces Tier 0 observable and Tier 1 self-supervised boundaries alongside explicit non-claims.",
      },
      {
        step: "02",
        title: "Stream windowed Parquet instead of giant JSON",
        body:
          "Tracked Near, Far, and ball observations live in Zstd-compressed Parquet windows loaded on demand (151 frames per slice), keeping frame-by-frame inspection responsive in the browser.",
      },
      {
        step: "03",
        title: "Query film with grounded SQL citations",
        body:
          "Ask Your Film executes deterministic queries against indexed match tables and returns clickable [shot_impact] frame timestamps with Filtered unverified: 0.",
      },
      {
        step: "04",
        title: "Export verifiable match provenance",
        body:
          "Every match dossier can be exported as a standalone HTML report alongside Signed Parquet/JSON artifacts sealed by a canonical SHA-256 digest and HMAC-SHA256 manifest.",
      },
    ],
    decisions: [
      {
        title: "Epistemic tiers belong in the UI",
        body:
          "Tier 0 observable coordinates and Tier 1 self-supervised representations are labeled explicitly alongside What This Does Not Claim—never disguised as automated line-calling or calibrated 3D force.",
      },
      {
        title: "Columnar windows beat monolithic dumps",
        body:
          "Serving Zstd Parquet frame slices on demand keeps scrubbing and the Frame Inspector fast without pulling tens of megabytes of JSON into memory.",
      },
      {
        title: "Every claim ends at a frame timestamp",
        body:
          "Ask Your Film and Shot / Stroke chips jump directly to the exact video frame and 23.77m × 10.97m tactical position so a coach can verify the clip before acting.",
      },
    ],
    limitations: [
      "Visual overlays and single-clip court line registration do not establish general tracking accuracy or automated line-calling precision across unseen courts.",
      "Pose kinematics in the current workspace are 2d_projected (z = 0.0, research_review_only); world-grounded 3D skeletal lift requires independent validation.",
      "Uncalibrated player and ball speeds remain labeled provisional outside cleared physical holdout windows.",
      "Broadcast clay-court clips shown in the walkthrough are technical product examples only; public commercial hero surfaces use CC0 hard-court footage.",
    ],
    nextMove:
      "Complete independent physical-holdout evaluation for SI speed and world-grounded 3D lift while keeping every unverified layer clearly gated inside Baseline OS.",
  },
];

export const flagshipSlugs = flagshipCaseStudies.map(({ slug }) => ({ slug }));

export function getFlagshipCaseStudy(
  slug: string,
): FlagshipCaseStudy | undefined {
  return flagshipCaseStudies.find((caseStudy) => caseStudy.slug === slug);
}
