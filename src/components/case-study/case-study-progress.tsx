"use client";

import { useEffect, useRef, useState } from "react";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "system", label: "System" },
  { id: "evidence", label: "Evidence" },
  { id: "decisions", label: "Decisions" },
  { id: "next", label: "Next" },
] as const;

export function CaseStudyProgress() {
  const [active, setActive] = useState<string>(sections[0].id);
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    const targets = sections.flatMap(({ id }) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    let frame = 0;

    function update() {
      frame = 0;
      const readingLine = (navigation.current?.getBoundingClientRect().bottom ?? 0) + 85;
      const current = targets.findLast((section) => section.getBoundingClientRect().top <= readingLine);
      setActive(current?.id ?? sections[0].id);
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <nav
      ref={navigation}
      aria-label="Case study sections"
      className="sticky top-[3.5rem] z-40 overflow-x-auto border-b border-[var(--rule)] bg-[var(--paper)]/95 backdrop-blur-md"
    >
      <div className="portfolio-container flex w-max min-w-full">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={active === section.id ? "location" : undefined}
            className={`border-b-2 px-3 py-2.5 font-mono text-[0.7rem] uppercase tracking-wider no-underline transition-colors sm:px-5 ${
              active === section.id
                ? "border-[var(--forest)] font-bold text-[var(--forest)]"
                : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
