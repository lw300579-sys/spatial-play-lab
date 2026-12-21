import Link from "next/link";
import { SITE } from "@/data/games";
import { TrackedLink } from "@/components/ui/tracked-link";

type ActivePath = "home" | "evidence" | "work" | "privacy";

export function SiteNav({
  isHome = true,
  activePath = isHome ? "home" : undefined,
}: {
  isHome?: boolean;
  activePath?: ActivePath;
}) {
  const prefix = isHome ? "" : "/";
  const links = [
    { href: `${prefix}#flagships`, label: "Work", key: "work" },
    { href: `${prefix}#games`, label: "Products", key: "products" },
    { href: "/evidence", label: "Evidence", key: "evidence" },
    { href: `${prefix}#contact`, label: "Contact", key: "contact" },
  ] as const;

  return (
    <header className="site-header">
      <div className="site-nav-inner portfolio-container">
        {isHome ? (
          <a
            href="#top"
            className="site-brand"
            aria-label={`${SITE.shortName} ${SITE.name}, back to top`}
          >
            <span className="site-monogram" aria-hidden="true">
              {SITE.shortName}
            </span>
            <span className="hidden whitespace-nowrap font-display text-base font-semibold tracking-tight text-[var(--ink)] min-[600px]:inline">
              {SITE.name}
            </span>
          </a>
        ) : (
          <Link
            href="/"
            className="site-brand"
            aria-label={`${SITE.shortName} ${SITE.name}, back to portfolio`}
          >
            <span className="site-monogram" aria-hidden="true">
              {SITE.shortName}
            </span>
            <span className="hidden whitespace-nowrap font-display text-base font-semibold tracking-tight text-[var(--ink)] min-[600px]:inline">
              {SITE.name}
            </span>
          </Link>
        )}

        <nav className="site-nav-links" aria-label="Primary">
          {links.map((link) => {
            const isActive =
              (activePath === "evidence" && link.key === "evidence") ||
              (activePath === "work" && link.key === "work");

            if (link.href === "/evidence") {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`site-nav-link ${
                    isActive ? "bg-[var(--forest-tint)] font-semibold text-[var(--forest)]" : ""
                  }`}
                >
                  {link.label}
                </Link>
              );
            }

            return (
              <a
                key={link.href}
                href={link.href}
                className={`site-nav-link ${
                  isActive ? "bg-[var(--forest-tint)] font-semibold text-[var(--forest)]" : ""
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <TrackedLink
            href="/ari-swerdlow-resume.pdf"
            download
            eventName="resume_download"
            eventTarget="navigation"
            className="site-nav-resume"
          >
            Résumé
          </TrackedLink>
        </nav>
      </div>
    </header>
  );
}
