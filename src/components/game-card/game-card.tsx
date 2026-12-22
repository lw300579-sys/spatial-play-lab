"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useState } from "react";
import { JIKU_GLOVEWORK_URL, projectProofById, type PortfolioProject } from "@/data/games";
import type { LiveProjectStatus } from "./game-matrix";
import { QrModal } from "@/components/qr-modal/qr-modal";
import { HardwareCard } from "@/components/ui/hardware-sheen";
import { TrackedLink } from "@/components/ui/tracked-link";

const actionById: Record<string, string> = {
  "jiku-tennis": "Play tennis",
  "jiku-boxing": "Play Boxing",
  "jiku-fitness": "Open Jiku Fitness",
  "form-pickleball": "Review your game",
  "ar-baseball": "Step up to bat",
  "ar-slicer": "Play Slicer",
  "asl-hero": "Practice a sign",
  "arcade-runner": "Play Orbitap",
};

export function GameCard({
  project,
  liveStatus,
}: {
  project: PortfolioProject;
  liveStatus?: LiveProjectStatus;
}) {
  const [qrOpen, setQrOpen] = useState(false);
  const closeQr = useCallback(() => setQrOpen(false), []);
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const proof = projectProofById[project.id];

  const [captureWidth, captureHeight] = project.preview.aspectRatio.split("/").map(Number);
  const isWideRatio = captureWidth / captureHeight >= 0.72;

  return (
    <HardwareCard
      className="project-card"
      data-project={project.id}
      data-ratio={isWideRatio ? "wide" : "portrait"}
      data-expanded={expanded ? "true" : "false"}
    >
      <div className="project-card-main">
        <figure className="project-bezel">
          <div
            className="project-bezel-img-wrap"
            style={{ aspectRatio: project.preview.aspectRatio }}
          >
            <Image
              src={project.preview.src}
              alt={project.preview.alt}
              fill
              loading="eager"
              sizes={isWideRatio ? "(max-width: 700px) 44vw, 200px" : "(max-width: 700px) 40vw, 172px"}
              className="object-contain"
            />
          </div>
          {project.preview.caption && (
            <figcaption className="project-bezel-caption">{project.preview.caption}</figcaption>
          )}
        </figure>

        <div className="project-card-body">
          <div className="project-card-header">
            <h3>{project.title}</h3>
          </div>
          <p className="project-description">{project.narrative}</p>
          <p className="project-requirements">
            {project.requirements}
            {project.id === "jiku-boxing" && (
              <>
                {" · "}
                <TrackedLink
                  href={JIKU_GLOVEWORK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  eventName="live_product_open"
                  eventTarget="jiku-glovework"
                  className="underline underline-offset-4 hover:text-[var(--forest)]"
                >
                  Glovework drills
                </TrackedLink>
              </>
            )}
          </p>

          <div className="project-actions">
            {project.liveUrl && (
              <TrackedLink
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                eventName="live_product_open"
                eventTarget={project.id}
                className="project-launch-pill"
              >
                {actionById[project.id] ?? "Open product"}
              </TrackedLink>
            )}
            {project.liveUrl && project.launchMode === "camera" && (
              <button
                className="project-ghost-btn project-qr-trigger"
                type="button"
                onClick={() => setQrOpen(true)}
              >
                Open phone QR
              </button>
            )}
            <button
              type="button"
              className="project-ghost-btn"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              aria-controls={detailsId}
            >
              {expanded ? "Hide details" : "Breakdown"}
            </button>
          </div>

          {project.id === "asl-hero" && <p className="project-privacy">{project.privacyNote}</p>}
          {liveStatus?.state === "degraded" && (
            <p role="status" className="project-status">
              The latest availability check failed. The demo may be temporarily unavailable.
            </p>
          )}
        </div>
      </div>

      <div id={detailsId} hidden={!expanded} className="project-breakdown">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
          <div className="flex flex-wrap items-center gap-4">
            <a
              className="project-capture-link"
              href={project.preview.src}
              target="_blank"
              rel="noopener noreferrer"
            >
              Full-size capture →
            </a>
            {project.id === "jiku-boxing" && (
              <Link href="/work/jiku" className="project-capture-link">
                Read case study →
              </Link>
            )}
          </div>
          <span className="font-mono text-xs text-[var(--ink-subtle)]">
            Verified {project.lastVerified} · {project.verificationLabel}.{" "}
            <a href="/evidence">Methods &amp; limits</a>
          </span>
        </div>

        <div className="project-breakdown-grid">
          <div>
            <h4>How it works</h4>
            <p>{project.spatialMechanics}</p>
            <ul>
              {project.challenges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="project-requirements mt-3">{project.techSpecs.join(" / ")}</p>
          </div>

          {proof && (
            <div>
              <h4>What changed &amp; verification</h4>
              <p>{proof.changed}</p>
              <p className="mt-2">{proof.impact}</p>
              <ul>
                {proof.validation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {project.id !== "asl-hero" && (
                <p className="mt-3 text-xs text-[var(--ink-subtle)]">{project.privacyNote}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {project.liveUrl && project.launchMode === "camera" && (
        <QrModal open={qrOpen} onClose={closeQr} url={project.liveUrl} title={project.title} />
      )}
    </HardwareCard>
  );
}
