"use client";

import { useEffect, useRef, useState } from "react";
import { matrixGames, type PortfolioProject } from "@/data/games";
import { DailySeedsRail } from "./daily-seeds-rail";
import { GameCard } from "./game-card";

export interface LiveProjectStatus {
  state: "operational" | "degraded";
  checkedAt: string;
}

const filters = [
  { id: "all", label: "All products" },
  { id: "camera-play", label: "Sports & movement" },
  { id: "hands-learn", label: "Language" },
  { id: "camera-free", label: "Play without camera" },
] as const;

type Filter = (typeof filters)[number]["id"];

function matches(project: PortfolioProject, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "camera-free") return Boolean(project.cameraFreePlay);
  return project.group === filter;
}

export function GameMatrix() {
  const directory = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [statuses, setStatuses] = useState<Record<string, LiveProjectStatus>>({});

  useEffect(() => {
    const section = directory.current;
    if (!section) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        fetch("/api/project-status", { signal: controller.signal })
          .then(async (response) => (response.ok ? response.json() : null))
          .then((data: { projects?: Record<string, LiveProjectStatus> } | null) => {
            if (data?.projects) setStatuses(data.projects);
          })
          .catch(() => {});
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);

  const visible = matrixGames.filter((project) => matches(project, filter));

  return (
    <section
      ref={directory}
      id="games"
      className="product-directory portfolio-container"
      aria-labelledby="directory-heading"
    >
      <div className="portfolio-section-heading">
        <h2 id="directory-heading">Try the products</h2>
        <p>Every shipped demo. Most run on your phone camera; tap mode works on desktop.</p>
      </div>
      <DailySeedsRail />
      <div className="directory-filters" role="group" aria-label="Filter products">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            aria-controls="product-results"
            onClick={() => setFilter(item.id)}
          >
            {item.label}{" "}
            <span>{matrixGames.filter((project) => matches(project, item.id)).length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        Showing {visible.length} of {matrixGames.length} products
      </p>
      <div id="product-results" className="catalog-grid">
        {visible.map((project) => (
          <GameCard key={project.id} project={project} liveStatus={statuses[project.id]} />
        ))}
      </div>
    </section>
  );
}
