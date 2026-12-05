import type { Metadata } from "next";
import Link from "next/link";
import { METRICS } from "@/data/metrics";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Accessible résumé for Ari Swerdlow, product engineer working in applied computer vision, browser AR, and interaction systems.",
  alternates: { canonical: "/resume" },
};

const projects = [
  {
    title: "Jiku Boxing & Jiku Fitness",
    role: "Product and engineering",
    body: "Shipped Jiku Boxing as a standalone camera-first boxing arcade (and Glovework drills) sharing an on-device MediaPipe pose worker with Jiku Fitness (posture assessment, weekly plans, push-ups, and pull-ups) around explicit play, rest, confidence, and recovery states.",
    proof: METRICS.resumeHighlights.boxingProof,
  },
  {
    title: "Jiku Tennis",
    role: "Court physics and pose AI",
    body: "Shipped 60/60 FPS (17.0ms p95, 0 hitches) mobile AR singles tennis with Paris Clay / London Grass / Flushing Hard bounce physics, signed down-the-line timing steering, and 4-shot adaptive Boss Matt AI.",
    proof: METRICS.resumeHighlights.tennisProof,
  },
  {
    title: "Jiku Baseball",
    role: "Game and pose systems",
    body: "Built a dual Camera + Tap three-inning baseball game with a centered X = 0.00m sweet spot, 3-station swept barrel arc, 16-slot 120Hz latency-compensated coyote buffer, and scaled Rookie–Boss thresholds.",
    proof: METRICS.resumeHighlights.baseballProof,
  },
  {
    title: "Baseline OS",
    role: "Research and product architecture",
    body: "Built Baseline OS, a film-anchored Spatial Sports OS linking ordinary match video, ITF court registration, WASB ball trajectories, windowed Zstd Parquet slices, grounded Ask Your Film SQL citations, 2D kinematics, and HMAC-SHA256 provenance exports.",
    proof: METRICS.resumeHighlights.baselineOsProof,
  },
] as const;

const additional = [
  `Form: Pickleball - pose, ball, and audio coaching workflows; ${METRICS.catalogCounts.formTests} and ${METRICS.catalogCounts.formE2E}`,
  `ASL Hero - self-hosted hand tracking and learned fallback; ${METRICS.catalogCounts.aslGestures}`,
  `AR Slicer - independent camera layer and bounded recovery; ${METRICS.catalogCounts.slicerTests}`,
  `Orbitap - seeded courses and shareable ghost runs; ${METRICS.catalogCounts.orbitapSeeds}`,
] as const;

export default function ResumePage() {
  return (
    <main className="resume-page mx-auto min-h-screen max-w-[8.5in] bg-white text-[var(--ink)] print:min-h-0 print:max-w-none">
      <header className="bg-[var(--stage)] px-7 py-6 text-white sm:px-10 print:px-9 print:py-5">
        <div className="flex items-start gap-4">
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-[var(--radius-control)] bg-[var(--forest)] font-mono text-base font-bold text-[#f6f7f5]"
            aria-hidden="true"
          >
            AS
          </div>
          <div>
            <h1 className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl print:text-[36px]">
              Ari Swerdlow
            </h1>
            <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--volt)] print:text-[11px]">
              Product engineer / applied computer vision
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#d7e2db] print:text-[9px]">
              Browser products where movement becomes input - built for noisy signals, real
              devices, clear recovery, and evidence that states its limits.
            </p>
          </div>
        </div>
        <address className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-white/20 pt-3 text-xs not-italic print:text-[8px]">
          <a href="mailto:aswerd2@gmail.com" className="text-white">
            aswerd2@gmail.com
          </a>
          <a href="https://ari-swerdlow.vercel.app" className="text-white">
            ari-swerdlow.vercel.app
          </a>
          <a href="https://github.com/lw300579-sys" className="text-white">
            github.com/lw300579-sys
          </a>
        </address>
      </header>

      <div className="grid gap-7 px-7 py-7 sm:grid-cols-[0.72fr_1.8fr] sm:px-10 print:grid-cols-[152px_1fr] print:gap-5 print:px-9 print:py-5">
        <aside className="space-y-6 print:space-y-4" aria-label="Profile and skills">
          <section>
            <h2 className="resume-heading">Profile</h2>
            <p className="resume-copy">
              Independent product engineer working across computer vision, interaction design, game
              systems, and release reliability. I turn uncertain camera input into sessions people
              can understand and recover.
            </p>
          </section>
          <section>
            <h2 className="resume-heading">Core strengths</h2>
            <ul className="resume-list">
              <li>Computer vision product UX</li>
              <li>Browser AR and camera pipelines</li>
              <li>Finite-state game systems</li>
              <li>Simulation and recorded replay</li>
              <li>On-device performance budgets</li>
              <li>Accessibility and recovery design</li>
              <li>Release gates and observability</li>
            </ul>
          </section>
          <section>
            <h2 className="resume-heading">Technology</h2>
            <p className="resume-copy">
              TypeScript, React, Next.js, Three.js, React Three Fiber, MediaPipe, TensorFlow.js,
              WebGL, Python, FastAPI, Playwright, deterministic simulation.
            </p>
          </section>
          <section className="rounded-[var(--radius-control)] border border-[var(--rule)] bg-[var(--paper-recessed)] p-3">
            <h2 className="resume-heading text-[var(--forest)]">Current focus</h2>
            <p className="resume-copy">
              Available for product engineering and applied computer vision work where software must
              understand the physical world.
            </p>
          </section>
        </aside>

        <div className="space-y-6 print:space-y-4">
          <section>
            <h2 className="resume-heading text-[var(--forest)]">
              Selected product work / 2025-2026
            </h2>
            <div className="mt-3 space-y-4 print:space-y-2.5">
              {projects.map((project) => (
                <article key={project.title} className="border-l-2 border-[var(--forest)] pl-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold print:text-[14px]">
                      {project.title}
                    </h3>
                    <p className="font-mono text-[0.65rem] uppercase text-[var(--ink-subtle)] print:text-[7px]">
                      {project.role}
                    </p>
                  </div>
                  <p className="resume-copy mt-1">{project.body}</p>
                  <p className="mt-1 font-mono text-[0.66rem] font-bold uppercase leading-snug text-[var(--forest)] print:text-[7.5px]">
                    {project.proof}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section>
            <h2 className="resume-heading text-[var(--forest)]">Additional systems shipped</h2>
            <ul className="resume-list mt-2">
              {additional.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="resume-heading text-[var(--forest)]">Engineering validation snapshot</h2>
            <dl className="mt-2 grid grid-cols-3 gap-2 tabular-nums">
              {METRICS.resumeHighlights.snapshotStats.map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-[var(--radius-control)] border border-[var(--rule)] bg-[var(--paper)] p-2"
                >
                  <dd className="font-display text-2xl font-bold print:text-[19px]">{value}</dd>
                  <dt className="font-mono text-[0.58rem] uppercase text-[var(--ink-subtle)] print:text-[7px]">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="resume-heading text-[var(--forest)]">What I can do for your team</h2>
            <div className="mt-2 grid gap-2 sm:grid-cols-3 print:grid-cols-3">
              {[
                [
                  "Prototype the hard input",
                  "Turn gesture, pose, video, or physical motion into a legible interaction loop.",
                ],
                [
                  "Make it trustworthy",
                  "Design confidence, failure, privacy, and recovery as product states.",
                ],
                [
                  "Ship with evidence",
                  "Use replay, simulation, browser gates, and honest metrics to protect the journey.",
                ],
              ].map(([title, body]) => (
                <article
                  key={title}
                  className="rounded-[var(--radius-control)] border border-[var(--rule)] p-2.5"
                >
                  <h3 className="text-sm font-bold print:text-[8.5px]">{title}</h3>
                  <p className="resume-copy mt-1">{body}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer className="border-t border-[var(--rule)] px-7 py-4 text-center font-mono text-[0.65rem] text-[var(--ink-subtle)] sm:px-10 print:px-9 print:py-2 print:text-[7px]">
        Engineering metrics, not user-outcome claims. Methods and open evidence gaps:
        ari-swerdlow.vercel.app/evidence
      </footer>

      <nav aria-label="Résumé actions" className="flex justify-center gap-3 px-4 pb-10 print:hidden">
        <a href="/ari-swerdlow-resume.pdf" download className="btn-primary">
          Download tagged PDF
        </a>
        <Link href="/" className="btn-secondary">
          Return to portfolio
        </Link>
      </nav>
    </main>
  );
}
