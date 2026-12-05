import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BaselineHeroStage } from "@/components/baseline/baseline-hero-stage";
import { BaselineSurfaceBento } from "@/components/baseline/baseline-surface-bento";
import { BaselineVideoShowcase } from "@/components/baseline/baseline-video-showcase";
import { CaseStudyEvidenceGallery } from "@/components/case-study/case-study-evidence-gallery";
import { CaseStudyProgress } from "@/components/case-study/case-study-progress";
import { GameplayReel } from "@/components/hero/gameplay-reel";
import { CourtBisectionSim } from "@/components/interactive/court-bisection-sim";
import { GoldenRallyScrubber } from "@/components/interactive/golden-rally-scrubber";
import { MovementProof } from "@/components/interactive/movement-proof";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteNav } from "@/components/ui/site-nav";
import { TrackedLink } from "@/components/ui/tracked-link";
import {
  flagshipCaseStudies,
  flagshipSlugs,
  getFlagshipCaseStudy,
} from "@/data/case-studies";
import { getFlagshipGameplay } from "@/data/gameplay";
import { JIKU_FITNESS_URL, SITE } from "@/data/games";

const siteUrl = "https://ari-swerdlow.vercel.app";

export const dynamicParams = false;

export function generateStaticParams() {
  return flagshipSlugs;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getFlagshipCaseStudy(slug);

  if (!caseStudy) return {};

  const title = `${caseStudy.title} case study`;
  const url = `${siteUrl}/work/${caseStudy.slug}`;
  const socialImage = `${url}/opengraph-image`;

  return {
    title,
    description: caseStudy.summary,
    alternates: { canonical: url },
    openGraph: {
      title: `${caseStudy.title} · ${caseStudy.thesis}`,
      description: caseStudy.summary,
      type: "article",
      url,
      images: [{ url: socialImage, width: 1200, height: 630, alt: `${caseStudy.title} case study` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${caseStudy.title} · ${caseStudy.thesis}`,
      description: caseStudy.summary,
      images: [socialImage],
    },
  };
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const caseStudy = getFlagshipCaseStudy(slug);

  if (!caseStudy) notFound();

  const capture = getFlagshipGameplay(caseStudy.slug);
  const isBoxing = caseStudy.slug === "jiku";
  const isBaselineOs = caseStudy.slug === "baseline-os";
  const related = flagshipCaseStudies.filter((item) => item.slug !== caseStudy.slug);
  const caseStudyUrl = `${siteUrl}/work/${caseStudy.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: `${caseStudy.title} case study`,
        headline: caseStudy.thesis,
        description: caseStudy.summary,
        url: caseStudyUrl,
        dateModified: caseStudy.updatedAt,
        author: { "@type": "Person", name: SITE.name, url: siteUrl },
        image: `${siteUrl}${caseStudy.preview.src}`,
      },
      ...(caseStudy.liveUrl
        ? [
            {
              "@type": "SoftwareApplication",
              name: caseStudy.title,
              applicationCategory: "MultimediaApplication",
              operatingSystem: "Modern mobile and desktop web browsers",
              url: caseStudy.liveUrl,
              description: caseStudy.summary,
              creator: { "@type": "Person", name: SITE.name, url: siteUrl },
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <a
        href="#case-study"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-[var(--radius-control)] focus:border focus:border-[var(--forest)] focus:bg-[var(--surface-raised)] focus:px-4 focus:py-2 focus:font-mono focus:text-sm"
      >
        Skip to case study
      </a>

      <SiteNav isHome={false} activePath="work" />
      <CaseStudyProgress />

      <main id="case-study">
        <section
          id="overview"
          className="scroll-mt-28 border-b border-[var(--rule)] py-12 sm:py-16"
        >
          <div className="portfolio-container grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <div>
              <p className="eyebrow text-[var(--forest)]">
                {caseStudy.label} · flagship case study
              </p>
              <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.5rem,5.8vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.035em]">
                {caseStudy.title}
              </h1>
              <p className="mt-4 max-w-2xl font-display text-xl font-medium leading-snug text-[var(--ink-muted)] sm:text-2xl">
                {caseStudy.thesis}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {caseStudy.liveUrl ? (
                  <TrackedLink
                    href={caseStudy.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="live_product_open"
                    eventTarget={caseStudy.productId}
                    className="btn-primary"
                  >
                    {isBoxing ? "Play Boxing" : `Try ${caseStudy.title}`}
                  </TrackedLink>
                ) : isBaselineOs ? (
                  <>
                    <a href="#baseline-demos" className="btn-primary">
                      Watch CV &amp; platform demos
                    </a>
                    <a href="#golden-rally" className="btn-secondary">
                      Explore workspace
                    </a>
                  </>
                ) : (
                  <span className="inline-flex items-center rounded-[var(--radius-control)] border border-[var(--rule)] bg-[var(--paper-recessed)] px-4 py-2.5 font-mono text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                    Public demo in progress
                  </span>
                )}
                {isBoxing && (
                  <TrackedLink
                    href={JIKU_FITNESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventName="live_product_open"
                    eventTarget="jiku-fitness"
                    className="btn-secondary"
                  >
                    Open Jiku Fitness
                  </TrackedLink>
                )}
              </div>
              <p className="mt-4 max-w-2xl font-mono text-xs leading-relaxed text-[var(--ink-subtle)]">
                {caseStudy.availability}
              </p>
            </div>

            {capture ? (
              <div id="replay" className="product-viewer">
                <GameplayReel game={capture} priority />
              </div>
            ) : isBaselineOs ? (
              <BaselineHeroStage />
            ) : (
              <figure className="case-overview-preview">
                <div
                  className="relative w-full overflow-hidden rounded-[var(--radius-bezel)] border border-[var(--hairline-dark)] bg-[#0a1218]"
                  style={{ aspectRatio: caseStudy.preview.aspectRatio }}
                >
                  <Image
                    src={caseStudy.preview.src}
                    alt={caseStudy.preview.alt}
                    fill
                    preload
                    className="object-contain"
                    sizes="(max-width: 1024px) 100vw, 48vw"
                  />
                </div>
                <figcaption className="mt-3 font-mono text-xs text-[#d7e1e6]">
                  {caseStudy.preview.caption}
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        <section className="case-decision py-10 sm:py-14" aria-labelledby="lead-decision">
          <div className="portfolio-container grid gap-6 lg:grid-cols-[1fr_0.85fr] lg:gap-12">
            <div>
              <h2
                id="lead-decision"
                className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
              >
                {caseStudy.leadDecision.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--ink-muted)]">
                {caseStudy.leadDecision.explanation}
              </p>
            </div>
            <div className="border-t border-[var(--rule)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <p className="eyebrow">How I verified it</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                {caseStudy.leadDecision.verification}
              </p>
              <a className="mt-2 text-sm" href="#evidence">
                See the engineering evidence <span className="ml-1.5" aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-[var(--rule)] bg-[var(--paper)] py-8 sm:py-10">
          <div className="portfolio-container">
            <dl className="grid overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] sm:grid-cols-2 lg:grid-cols-6">
              {[
                ["Role", caseStudy.role],
                ["Team", caseStudy.team],
                ["Timeline", caseStudy.timeframe],
                ["Maturity", caseStudy.maturity],
                ["Camera data", caseStudy.privacy],
                ["Verified", `${caseStudy.lastVerified} · ${caseStudy.verificationScope}`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border-b border-[var(--rule)] p-4 last:border-b-0 sm:border-r lg:border-b-0 lg:last:border-r-0"
                >
                  <dt className="eyebrow text-[var(--forest)]">{label}</dt>
                  <dd className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--ink)]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="border-b border-[var(--rule)] py-14 sm:py-20">
          <div className="portfolio-container grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            <div>
              <p className="eyebrow text-[var(--forest)]">The product</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                The problem was never just detection.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
                {caseStudy.problem}
              </p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-subtle)] sm:p-8">
              <p className="eyebrow">What I built</p>
              <p className="mt-3 font-display text-xl font-semibold leading-snug text-[var(--ink)] sm:text-2xl">
                {caseStudy.outcome}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
                {caseStudy.built}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {caseStudy.technologies.map((technology) => (
                  <span key={technology} className="spec-badge">
                    {technology}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {isBaselineOs ? (
          <>
            <BaselineVideoShowcase />
            <GoldenRallyScrubber />
            <BaselineSurfaceBento />
            <CourtBisectionSim />
          </>
        ) : (
          <CaseStudyEvidenceGallery caseStudy={caseStudy} />
        )}

        {!isBaselineOs && (
          <section className="border-b border-[var(--rule)] bg-[var(--paper-recessed)] py-12 sm:py-16">
            <div className="portfolio-container">
              <div className="portfolio-section-heading">
                <h2>Try the interaction gate</h2>
                <p>
                  Watch a looping replay, scrub frame by frame, or drag across the stage to compare
                  true hand motion, raw camera noise, lagging EMA, and 1-Euro velocity gating.
                </p>
              </div>
              <MovementProof
                defaultMode="gate"
                defaultSport={caseStudy.slug === "jiku-baseball" ? "baseball" : "boxing"}
              />
            </div>
          </section>
        )}

        <section
          id="system"
          className="scroll-mt-28 border-b border-[var(--rule)] bg-[var(--stage)] py-14 text-[#f4f6ec] sm:py-20"
        >
          <div className="portfolio-container">
            <p className="eyebrow" style={{ color: "var(--volt)" }}>
              System walkthrough
            </p>
            <h2 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
              From physical signal to a result the person can trust.
            </h2>

            <div className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/15 bg-white/15 md:grid-cols-2">
              {caseStudy.system.map((step) => (
                <article key={step.step} className="bg-[var(--stage)] p-6 sm:p-7">
                  <span className="inline-flex rounded-[var(--radius-control)] border border-[var(--volt)]/40 bg-[var(--stage-raised)] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[var(--volt)]">
                    {step.step}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold sm:text-2xl">{step.title}</h3>
                  <p className="mt-2.5 text-base leading-relaxed text-[#cfdcd3]">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="evidence" className="scroll-mt-28 border-b border-[var(--rule)] py-14 sm:py-20">
          <div className="portfolio-container">
            <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
              <div>
                <p className="eyebrow text-[var(--forest)]">Evidence, with boundaries</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  What has actually been verified.
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--ink-muted)]">
                Each result includes its date and test method. The limitations below describe what
                still needs to be tested.
              </p>
            </div>

            <div className="mt-8 grid gap-3 md:hidden">
              {caseStudy.proof.map((item) => (
                <article
                  key={item.label}
                  className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--surface-raised)] p-4"
                >
                  <h3 className="flex flex-wrap items-baseline justify-between gap-2 font-semibold">
                    <span>{item.label}</span>
                    <span className="font-display text-2xl font-bold tabular-nums text-[var(--forest)]">
                      {item.value}
                    </span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {item.detail}
                  </p>
                  <p className="mt-2 font-mono text-xs leading-relaxed text-[var(--ink-subtle)]">
                    <time dateTime={item.measuredAt}>{item.measuredAt}</time> · {item.method}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-8 hidden overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-[var(--stage)] text-[#f4f6ec]">
                  <tr>
                    {["Metric", "Result", "Measured", "Method"].map((heading) => (
                      <th key={heading} scope="col" className="px-4 py-3 font-mono text-xs uppercase tracking-wider">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {caseStudy.proof.map((item) => (
                    <tr key={item.label} className="border-t border-[var(--rule)] align-top">
                      <th scope="row" className="px-4 py-4 font-semibold text-[var(--ink)]">
                        {item.label}
                      </th>
                      <td className="px-4 py-4 font-display text-2xl font-bold tabular-nums text-[var(--forest)]">
                        {item.value}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        <time dateTime={item.measuredAt}>{item.measuredAt}</time>
                      </td>
                      <td className="max-w-lg px-4 py-4 text-[var(--ink-muted)]">
                        <p>{item.detail}</p>
                        <p className="mt-1 font-mono text-xs text-[var(--ink-subtle)]">
                          {item.method}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Link href="/evidence" className="studio-text-link mt-5">
              Open the public evidence ledger →
            </Link>
          </div>
        </section>

        <section
          id="decisions"
          className="scroll-mt-28 border-b border-[var(--rule)] bg-[var(--paper-recessed)] py-14 sm:py-20"
        >
          <div className="portfolio-container grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <p className="eyebrow text-[var(--forest)]">Product decisions</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
                The choices behind the system.
              </h2>
              <div className="mt-6 space-y-3">
                {caseStudy.decisions.map((decision) => (
                  <article
                    key={decision.title}
                    className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--surface-raised)] p-5"
                  >
                    <h3 className="font-display text-lg font-bold">{decision.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {decision.body}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow text-[var(--terracotta)]">Honest limitations</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
                What still needs testing.
              </h2>
              <ul className="mt-6 space-y-3">
                {caseStudy.limitations.map((limitation) => (
                  <li
                    key={limitation}
                    className="flex gap-3 rounded-[var(--radius-bezel)] border border-[var(--terracotta)]/30 bg-[var(--surface-raised)] px-4 py-3.5 text-sm leading-relaxed text-[var(--ink-muted)]"
                  >
                    <span aria-hidden="true" className="font-mono font-bold text-[var(--terracotta)]">
                      —
                    </span>
                    <span>{limitation}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="next" className="scroll-mt-28 border-b border-[var(--rule)] py-14 sm:py-20">
          <div className="portfolio-container">
            <div className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--stage)] p-7 text-[#f4f6ec] sm:p-10">
              <p className="eyebrow" style={{ color: "var(--volt)" }}>
                Best next move
              </p>
              <p className="mt-3 max-w-4xl font-display text-2xl font-bold leading-tight sm:text-3xl">
                {caseStudy.nextMove}
              </p>
              <TrackedLink
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Product engineering conversation · ${caseStudy.title}`)}`}
                eventName="contact_intent"
                eventTarget={`${caseStudy.slug}-case-study`}
                className="gameplay-toggle mt-7"
              >
                Discuss a project
              </TrackedLink>
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <div className="portfolio-container">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Continue exploring</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
                  More selected work
                </h2>
              </div>
              <Link href="/#contact" className="studio-text-link">
                Contact Ari
              </Link>
            </div>

            <div className="mt-7 grid gap-5 md:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/work/${item.slug}`}
                  className="group grid grid-cols-[7.5rem_1fr] overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--surface-raised)] text-[var(--ink)] no-underline shadow-[var(--shadow-subtle)] transition-colors hover:border-[var(--forest)] sm:grid-cols-[10rem_1fr]"
                >
                  <div className="relative min-h-32 bg-[var(--stage)]">
                    <Image
                      src={item.preview.src}
                      alt=""
                      fill
                      className="object-contain p-2.5"
                      sizes="160px"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="eyebrow">{item.label}</p>
                    <h3 className="mt-1 font-display text-xl font-bold sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                      {item.thesis}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
