import { useId } from "react";
import { Star, ExternalLink } from "lucide-react";
import type { GitHubRepository } from "@typings/github";
import languageIconSvgs from "../../../data/languageIcons.json";
import en from "../../../locales/en-GB.json";
import es from "../../../locales/es-MX.json";

/** Brand colour used to tint each language badge. */
const LANGUAGE_COLORS: Record<string, string> = {
  Java: "#e76f00",
  TypeScript: "#3178c6",
  JavaScript: "#eab308",
  Python: "#3b82c4",
  HTML: "#e44d26",
  CSS: "#2965f1",
  Kotlin: "#8b5cf6",
  C: "#7f8b99",
  "C++": "#0284c7",
  Shell: "#d9a400",
  JSON: "#64748b",
};

interface ProjectCardProps {
  repo: GitHubRepository;
  className?: string;
  /** Entrance stagger index (set by parent list). Kept for API compatibility. */
  index?: number;
  /** Current locale — drives link target, accessible name and fallback strings. */
  lang?: string;
}

export default function ProjectCard({
  repo,
  className,
  lang = "en-GB",
}: ProjectCardProps) {
  const i18n = lang === "es-MX" ? es : en;
  const languageTooltipId = useId();
  // Inline SVG fetched once by scripts/fetch-icons.mjs — zero runtime requests
  // (previously Iconify's API called home with the visitor's IP on every list).
  // GitHub says "C++"; the icon file uses "Cpp".
  const iconKey = repo.language === "C++" ? "Cpp" : repo.language;
  const iconSvg = iconKey
    ? languageIconSvgs[iconKey as keyof typeof languageIconSvgs]
    : undefined;

  return (
    <article
      className={`${className ?? ""} sheet-rule relative flex h-full min-h-56 min-w-0 flex-col gap-4 overflow-hidden rounded-lg bg-(--color-bg-elevated) p-6 transition-colors duration-200 hover:border-(--color-cobalt) hover:bg-(--color-paper) dark:bg-(--color-dark-surface) dark:hover:border-(--color-dark-cobalt) dark:hover:bg-(--color-dark-paper)`}
    >
      {/* Header */}
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1 overflow-hidden">
          <h3>
            <a
              href={`/${lang}/${repo.name}`}
              className="focus-ring block min-w-0 truncate text-xl font-semibold text-(--color-text-primary) transition-colors duration-200 hover:text-(--color-cobalt) dark:text-(--color-dark-text-primary) dark:hover:text-(--color-dark-cobalt)"
            >
              {repo.name}
            </a>
          </h3>
        </div>

        {/* Direct anchor (no button wrapper): valid nesting + ≥24×24 tap target */}
        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={i18n["repo.openAria"].replace("{name}", repo.name)}
          className="shrink-0 rounded-md p-2 text-(--color-text-muted) transition-all duration-200 hover:text-(--color-primary) hover:bg-(--color-bg-muted) focus-ring dark:text-(--color-dark-text-muted) dark:hover:bg-(--color-dark-surface-elevated) dark:hover:text-(--color-dark-primary)"
        >
          <ExternalLink style={{ width: "18px", height: "18px" }} />
        </a>
      </div>

      {/* Description */}
      <p className="grow text-sm text-(--color-text-secondary) line-clamp-2 dark:text-(--color-dark-text-secondary)">
        {repo.description || i18n["repo.noDescription"]}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-2 border-t border-(--color-border) pt-2 dark:border-(--color-dark-border)">
        <div className="flex items-center gap-1.5 text-sm text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)">
          <Star
            aria-hidden="true"
            style={{
              width: "16px",
              height: "16px",
              color: "var(--color-accent-ice-dark)",
              fill: repo.stargazers_count > 0 ? "var(--color-accent-ice-dark)" : "none",
            }}
          />
          <span className="font-medium tabular-nums">{repo.stargazers_count}</span>

          {/* Language icon (local inline SVG with contrasting badge background) */}
          {iconSvg && (
            <div className="ml-3 flex items-center gap-2">
              <span className="group relative inline-flex">
                <span
                  id={languageTooltipId}
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-[180px] -translate-x-1/2 border border-(--color-line) bg-(--color-ink) px-2 py-1 text-[11px] leading-snug text-(--color-sheet) opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:border-(--color-dark-line) dark:bg-(--color-dark-ink) dark:text-(--color-dark-paper)"
                >
                  {repo.language}
                </span>
                <span
                  role="img"
                  tabIndex={0}
                  aria-label={repo.language ?? ""}
                  aria-describedby={languageTooltipId}
                  data-language={repo.language ?? undefined}
                  style={{ "--lang": LANGUAGE_COLORS[repo.language ?? ""] ?? "#6366f1" } as React.CSSProperties}
                  className="lang-badge focus-ring"
                  dangerouslySetInnerHTML={{ __html: iconSvg }}
                />
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
