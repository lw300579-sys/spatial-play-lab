export type BaselineLicense = "cc0" | "technical-example" | "ui-capture";

export interface BaselineVideoAsset {
  id: string;
  title: string;
  shortLabel: string;
  src: string;
  poster: string;
  aspectRatio: "16/9";
  specs: string;
  durationLabel: string;
  license: BaselineLicense;
  licenseLabel: string;
  description: string;
  ariaLabel: string;
  ambient?: boolean;
}

export interface BaselineScreenshotAsset {
  id: string;
  title: string;
  shortLabel: string;
  src: string;
  width: number;
  height: number;
  aspectRatio: `${number}/${number}`;
  badge: string;
  license: BaselineLicense;
  licenseLabel: string;
  alt: string;
  caption: string;
  detail: string;
  stepMeta?: {
    stepCode: string;
    timeLabel: string;
    question: string;
  };
}

export const BASELINE_VIDEOS = {
  cc0Wipe: {
    id: "cc0-wipe",
    title: "Before / After Hero Wipe (CC0 Hard Court)",
    shortLabel: "Before / After (CC0)",
    src: "/media/videos/03_cc0_hero_wipe_before_after_hardcourt.mp4",
    poster: "/media/screenshots/11_cc0_before_after_hardcourt_banner.webp",
    aspectRatio: "16/9",
    specs: "1280×720 · 30 fps · 2.8 MB",
    durationLabel: "11.5 s",
    license: "cc0",
    licenseLabel: "CC0 Public Domain",
    description:
      "Animated split-screen wipe sweeping between raw CC0 hard-court footage and Baseline OS live CV tracking: ITF court wireframe, WASB ball trajectory, Near/Far pose skeletons, and Court Radar.",
    ariaLabel: "Before and after split-screen video comparing raw CC0 hard-court footage with Baseline OS computer vision tracking",
    ambient: true,
  },
  cc0Tracking1080p: {
    id: "cc0-tracking-1080p",
    title: "Full-HD 1080p CV Tracking Showcase (CC0 Hard Court)",
    shortLabel: "1080p CV Tracking (CC0)",
    src: "/media/videos/04_cc0_tracking_hardcourt_1080p.mp4",
    poster: "/media/screenshots/11_cc0_before_after_hardcourt_banner.webp",
    aspectRatio: "16/9",
    specs: "1920×1080 · 30 fps · 5.5 MB",
    durationLabel: "11.5 s",
    license: "cc0",
    licenseLabel: "CC0 Public Domain",
    description:
      "Full-screen 1080p annotated hard-court rally with observable court wireframe registration, Near/Far pose overlays, ball trail, top telemetry HUD, and bottom-right Court Radar.",
    ariaLabel: "Full-HD 1080p CC0 hard-court rally with Baseline OS annotated tracking overlays and Court Radar",
  },
  productReel: {
    id: "product-reel",
    title: "Baseline OS Full Platform Product Reel",
    shortLabel: "25s Product Reel",
    src: "/media/videos/05_baseline_os_product_reel.mp4",
    poster: "/media/screenshots/10_before_after_clay_banner.webp",
    aspectRatio: "16/9",
    specs: "1280×720 · 30 fps · 4.6 MB",
    durationLabel: "25.4 s",
    license: "technical-example",
    licenseLabel: "Technical example · Product reel",
    description:
      "Nine-beat platform walkthrough: CC0 wipe, clay CV technical example, Match Catalog, Workspace, 2D Tactical Surface, windowed Parquet telemetry, grounded Ask Your Film SQL search, HMAC-SHA256 provenance export, and Club Edge.",
    ariaLabel: "25-second Baseline OS platform walkthrough reel covering tracking, workspace, Parquet inspector, SQL search, provenance export, and club operations",
  },
  clayWipe: {
    id: "clay-wipe",
    title: "Clay Court Before / After Wipe",
    shortLabel: "Clay Before / After",
    src: "/media/videos/01_hero_wipe_before_after_tennis.mp4",
    poster: "/media/screenshots/10_before_after_clay_banner.webp",
    aspectRatio: "16/9",
    specs: "1280×720 · 25 fps · 2.7 MB",
    durationLabel: "10.0 s",
    license: "technical-example",
    licenseLabel: "Technical example · Broadcast clay",
    description:
      "Technical broadcast clay-court evaluation clip showing animated wipe from raw broadcast to cyan ITF court wireframe, Near/Far pose skeletons, tapered ball trail, and Court Radar.",
    ariaLabel: "Technical example clay-court broadcast video wiping between raw footage and Baseline OS tracking overlays",
  },
  clayFull: {
    id: "clay-full",
    title: "Full Annotated Clay Rally",
    shortLabel: "Annotated Clay Rally",
    src: "/media/videos/02_tracking_clay_rally_full.mp4",
    poster: "/media/screenshots/10_before_after_clay_banner.webp",
    aspectRatio: "16/9",
    specs: "1280×720 · 25 fps · 2.3 MB",
    durationLabel: "10.0 s",
    license: "technical-example",
    licenseLabel: "Technical example · Broadcast clay",
    description:
      "Uninterrupted broadcast clay-court technical example displaying the top telemetry HUD, Near/Far pose boxes, ball trajectory ribbon, and synchronized bottom-right Court Radar.",
    ariaLabel: "Technical example full annotated clay-court rally with telemetry HUD and Court Radar",
  },
} as const satisfies Record<string, BaselineVideoAsset>;

export const BASELINE_SCREENSHOTS = {
  cc0Banner: {
    id: "cc0-before-after-banner",
    title: "CC0 Split Banner: Before / After",
    shortLabel: "CC0 Split Banner",
    src: "/media/screenshots/11_cc0_before_after_hardcourt_banner.png",
    width: 1280,
    height: 720,
    aspectRatio: "1280/720",
    badge: "1280×720 Banner",
    license: "cc0",
    licenseLabel: "CC0 Public Domain",
    alt: "50/50 split comparison of raw CC0 hard-court video on the left and Baseline OS live CV tracking overlays with court wireframe, pose skeleton, ball trail, and Court Radar on the right.",
    caption: "CC0 Before / After · Raw hard-court footage vs. Baseline OS CV tracking",
    detail:
      "High-contrast 50/50 comparison pairing public-domain hard-court footage with observable court wireframe registration, player pose overlay, ball trail, and Court Radar.",
  },
  cc0Workspace: {
    id: "cc0-hardcourt-workspace",
    title: "60 fps CC0 Hard-Court Workspace",
    shortLabel: "Workspace (CC0)",
    src: "/media/screenshots/03_cc0_hardcourt_workspace.png",
    width: 2880,
    height: 1800,
    aspectRatio: "2880/1800",
    badge: "2× Retina · 60 fps",
    license: "cc0",
    licenseLabel: "CC0 Public Domain",
    alt: "Baseline OS workspace playing the 60 fps CC0 hard-court demo beside the Epistemic Gate TIER_1_SELF_SUPERVISED sidebar, Synced Frame Clock, and explicit What This Does Not Claim boundaries.",
    caption: "Match Workspace (CC0) · Synced 60 fps playback with epistemic gate sidebar",
    detail:
      "Retina workspace capture showing Clean Broadcast vs. Annotated Tracking toggles, Synced Frame Clock, and explicit non-claims (no unvalidated SI speed or 3D joint depth from 2D projection).",
    stepMeta: {
      stepCode: "02",
      timeLabel: "00:02.0",
      question: "How does the workspace separate observable film from model inferences?",
    },
  },
  matchCatalog: {
    id: "match-library-catalog",
    title: "Match Film & Telemetry Catalog",
    shortLabel: "Match Catalog",
    src: "/media/screenshots/02_match_library_catalog.png",
    width: 2880,
    height: 1800,
    aspectRatio: "2880/1800",
    badge: "2× Retina · Matches Hub",
    license: "ui-capture",
    licenseLabel: "Baseline OS UI",
    alt: "Baseline OS Match Film and Telemetry Catalog showing sport filters, Video Ready and Parquet Ready badges, epistemic tier tags, and the MP4/MOV upload intake panel.",
    caption: "Match Catalog · Sport filters, Video Ready / Parquet Ready badges, and MP4/MOV intake",
    detail:
      "Multi-sport match library indexing Video Ready and Parquet Ready streams alongside self-serve MP4/MOV upload intake that emits Tier 0 observable coordinates without fabricating uncalibrated SI claims.",
    stepMeta: {
      stepCode: "01",
      timeLabel: "00:00.0",
      question: "How are matches indexed and uploaded without losing epistemic status?",
    },
  },
  overviewTacticalBoard: {
    id: "overview-live-tactical-board",
    title: "Shot Jump Chips & 2D Match Tactical Surface",
    shortLabel: "2D Tactical Surface",
    src: "/media/screenshots/12_overview_live_tactical_board.png",
    width: 1024,
    height: 640,
    aspectRatio: "1024/640",
    badge: "Overview Tab · 23.77m × 10.97m",
    license: "ui-capture",
    licenseLabel: "Baseline OS UI",
    alt: "Baseline OS Overview tab showing clickable Shot / Stroke timestamp jump chips above a canonical 23.77m by 10.97m 2D Match Tactical Surface with Near, Far, and Ball markers.",
    caption: "Overview Tab · Clickable Shot / Stroke chips synced to 23.77m × 10.97m 2D court",
    detail:
      "Detected rally and Shot / Stroke jump chips synchronized to Near, Far, and Ball positions on canonical court_x (0–23.77m) and court_y (0–10.97m) axes.",
    stepMeta: {
      stepCode: "03",
      timeLabel: "00:04.2",
      question: "How do coaches jump directly from a detected stroke to canonical court space?",
    },
  },
  parquetInspector: {
    id: "tracking-parquet-inspector",
    title: "Windowed Zstd Parquet Telemetry & Frame Inspector",
    shortLabel: "Parquet Inspector",
    src: "/media/screenshots/04_tracking_parquet_inspector.png",
    width: 1024,
    height: 640,
    aspectRatio: "1024/640",
    badge: "Tracking Tab · Zstd Parquet",
    license: "ui-capture",
    licenseLabel: "Baseline OS UI",
    alt: "Baseline OS Tracking tab showing Windowed Parquet Telemetry with 151 frames loaded on demand, Frame Inspector for f0, and Frame-Synced Tactical Court.",
    caption: "Tracking Tab · Windowed Zstd Parquet Telemetry (151 frames on demand, zero monolithic JSON)",
    detail:
      "Loads windowed Zstd Parquet slices (f0–f150, 151 frames on demand) with per-frame slot coordinates, detection confidence, and film seek controls without loading 36MB monolithic JSON.",
    stepMeta: {
      stepCode: "04",
      timeLabel: "00:06.0",
      question: "How does scrubbing stay responsive without loading monolithic match JSON?",
    },
  },
  askYourFilm: {
    id: "tactics-ask-your-film",
    title: "Ask Your Film · Grounded SQL Citations",
    shortLabel: "Ask Your Film",
    src: "/media/screenshots/09_tactics_ask_your_film.png",
    width: 1024,
    height: 640,
    aspectRatio: "1024/640",
    badge: "Tactics Tab · Filtered unverified: 0",
    license: "ui-capture",
    licenseLabel: "Tier 0 Observable",
    alt: "Baseline OS Tactics tab showing Ask Your Film natural-language query returning a grounded SQL answer with 6 clickable shot_impact timestamp chips and Filtered unverified: 0.",
    caption: "Tactics Tab · Grounded SQL Ask Your Film returning 6 clickable [shot_impact] citations",
    detail:
      "Deterministic Ask Your Film query anchored to SQL/Parquet tables (Tier 0 observable, VLM: not_requested, Filtered unverified: 0), returning 6 clickable [shot_impact] frame timestamps.",
    stepMeta: {
      stepCode: "05",
      timeLabel: "00:08.5",
      question: "How does film search prevent unverified claims from reaching a coach?",
    },
  },
  shareExportProvenance: {
    id: "share-export-provenance",
    title: "HMAC-SHA256 Signed Provenance & Export",
    shortLabel: "Provenance Export",
    src: "/media/screenshots/06_share_export_provenance.png",
    width: 1024,
    height: 640,
    aspectRatio: "1024/640",
    badge: "Share & Export · HMAC-SHA256",
    license: "ui-capture",
    licenseLabel: "Baseline OS UI",
    alt: "Baseline OS Share and Export tab displaying Self-Serve HTML Match Report, Evidence ZIP with HMAC-SHA256 Signed Provenance Manifest and canonical SHA-256 digest, and Signed Parquet/JSON export buttons.",
    caption: "Share & Export · HMAC-SHA256 signed provenance manifest, Parquet/JSON, and HTML report",
    detail:
      "Produces a canonical SHA-256 manifest digest with HMAC-SHA256 signature, Signed Parquet and JSON export bundles, standalone HTML Match Report, and optional coach sign-off.",
    stepMeta: {
      stepCode: "06",
      timeLabel: "00:10.0",
      question: "How can shared reports and exported telemetry be verified later?",
    },
  },
  clayWorkspaceHero: {
    id: "clay-workspace-hero",
    title: "Match Workspace · Annotated Clay Playback",
    shortLabel: "Clay Workspace",
    src: "/media/screenshots/01_workspace_annotated_tracking_hero.png",
    width: 1024,
    height: 640,
    aspectRatio: "1024/640",
    badge: "Workspace · 25 fps",
    license: "technical-example",
    licenseLabel: "Technical example · Broadcast clay",
    alt: "Baseline OS workspace mid-rally on a broadcast clay court showing cyan court wireframe, Near and Far pose skeletons, yellow ball trail, HUD bar, Synced Frame Clock, and explicit non-claims.",
    caption: "Technical example · Mid-rally clay workspace with burned-in wireframe & Synced Frame Clock",
    detail:
      "Mid-rally playback view pairing burned-in court geometry, Near/Far pose overlays, ball trail, and HUD readouts with the Synced Frame Clock and epistemic non-claims panel.",
  },
  biomechanicsStrokeDna: {
    id: "biomechanics-stroke-dna",
    title: "2D Projected Kinematics & Stroke DNA",
    shortLabel: "Biomechanics",
    src: "/media/screenshots/05_biomechanics_stroke_dna.png",
    width: 1024,
    height: 640,
    aspectRatio: "1024/640",
    badge: "Biomechanics Tab · 2d_projected",
    license: "ui-capture",
    licenseLabel: "Tier 0 Observable",
    alt: "Baseline OS Biomechanics tab showing 2d_projected Pose and Kinetic Summary with zero fabricated Z depth, sample joint angles, and contact-aligned technique review disclosures.",
    caption: "Biomechanics Tab · 2d_projected kinematics with explicit zero-fabricated-Z disclosure",
    detail:
      "Presents 2D projected joint angles (z = 0.0, no fabricated 3D depth or synthetic torque) alongside research_review_only disclosures for contact-aligned technique review.",
  },
  playersAthleteOs: {
    id: "players-athlete-os",
    title: "Players Hub · Athlete OS & Recruiting Passport",
    shortLabel: "Players Hub",
    src: "/media/screenshots/07_players_athlete_os.png",
    width: 2880,
    height: 1800,
    aspectRatio: "2880/1800",
    badge: "2× Retina · Players Hub",
    license: "ui-capture",
    licenseLabel: "Tier 0 Observable",
    alt: "Baseline OS Players and Historical Telemetry hub showing 1-click cross-match player identity confirmation, indexed roster, and College Recruiting Passport HTML/JSON export.",
    caption: "Players Hub · Cross-match identity confirmation, longitudinal roster, and Recruiting Passport",
    detail:
      "Connects Near/Far court slots across matches via 1-click identity confirmation, builds a longitudinal ledger, and exports a grounded College Recruiting Passport.",
  },
  clubSmartCourts: {
    id: "club-smart-courts",
    title: "Club & Smart Court Edge Operations Hub",
    shortLabel: "Club & Smart Courts",
    src: "/media/screenshots/08_club_smart_courts.png",
    width: 2880,
    height: 1800,
    aspectRatio: "2880/1800",
    badge: "2× Retina · Club Hub",
    license: "ui-capture",
    licenseLabel: "Baseline OS UI",
    alt: "Baseline OS Club and Smart Court Operations Hub featuring BYO-Camera RTSP edge provisioning, QR match claiming tokens, and CourtReserve and Playbypoint webhook adapters.",
    caption: "Club Hub · BYO-Camera RTSP edge provisioning, QR match claiming & booking webhooks",
    detail:
      "Facility inventory and edge provisioning hub supporting fixed-court BYO-Camera RTSP streams, QR match-claiming tokens, and CourtReserve / Playbypoint webhook adapters.",
  },
  clayBanner: {
    id: "clay-before-after-banner",
    title: "Clay Split Banner: Before / After",
    shortLabel: "Clay Split Banner",
    src: "/media/screenshots/10_before_after_clay_banner.png",
    width: 1280,
    height: 720,
    aspectRatio: "1280/720",
    badge: "1280×720 Banner",
    license: "technical-example",
    licenseLabel: "Technical example · Broadcast clay",
    alt: "50/50 split comparison of raw broadcast clay-court footage on the left and Baseline OS CV tracking overlays with court wireframe, pose skeletons, ball ribbon, and Court Radar on the right.",
    caption: "Technical example · 50/50 broadcast clay Before / After comparison",
    detail:
      "Broadcast clay technical comparison highlighting court wireframe registration, dual-player pose overlays, ball trajectory ribbon, and Court Radar.",
  },
} as const satisfies Record<string, BaselineScreenshotAsset>;

/** 6-step product workflow displayed in the interactive timeline scrubber. */
export const BASELINE_WORKFLOW_STEPS: readonly BaselineScreenshotAsset[] = [
  BASELINE_SCREENSHOTS.matchCatalog,
  BASELINE_SCREENSHOTS.cc0Workspace,
  BASELINE_SCREENSHOTS.overviewTacticalBoard,
  BASELINE_SCREENSHOTS.parquetInspector,
  BASELINE_SCREENSHOTS.askYourFilm,
  BASELINE_SCREENSHOTS.shareExportProvenance,
];

/** 6 specialized platform surfaces & before/after comparisons displayed in the bento grid. */
export const BASELINE_SURFACE_BENTO: readonly BaselineScreenshotAsset[] = [
  BASELINE_SCREENSHOTS.clayWorkspaceHero,
  BASELINE_SCREENSHOTS.biomechanicsStrokeDna,
  BASELINE_SCREENSHOTS.playersAthleteOs,
  BASELINE_SCREENSHOTS.clubSmartCourts,
  BASELINE_SCREENSHOTS.cc0Banner,
  BASELINE_SCREENSHOTS.clayBanner,
];
