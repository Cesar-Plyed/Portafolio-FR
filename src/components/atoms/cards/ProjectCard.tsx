import { Star, ExternalLink } from "lucide-react";
import SecondaryButton from "../buttons/SecondaryButton";
import detectLanguage from "@shared/languageDetector";
import type { GitHubRepository } from "@typings/github";
import languageIconSvgs from "../../../data/languageIcons.json";
import en from "../../../locales/en-GB.json";
import es from "../../../locales/es-MX.json";

interface ProjectCardProps {
  repo: GitHubRepository;
  className?: string;
  /** Entrance stagger index (set by parent list). */
  index?: number;
  /** Current locale — drives fallback strings. */
  lang?: string;
}

export default function ProjectCard({
  repo,
  className,
  index,
  lang = "en-GB",
}: ProjectCardProps) {
  const i18n = lang === "es-MX" ? es : en;
  // Inline SVG fetched once by scripts/fetch-icons.mjs — zero runtime requests
  // (previously Iconify's API called home with the visitor's IP on every list).
  const iconSvg = repo.language
    ? languageIconSvgs[repo.language as keyof typeof languageIconSvgs]
    : undefined;

  return (
    <article
      className={`${className ?? ""} group relative flex h-full min-h-56 min-w-0 flex-col gap-4 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-bg-elevated) p-6 transition-all duration-300 hover:-translate-y-1 hover:border-(--color-primary)/40 hover:shadow-lg animate-entrance dark:border-(--color-dark-border) dark:bg-(--color-dark-surface) dark:hover:border-(--color-dark-primary)/50`}
      style={index !== undefined ? ({ "--i": index } as React.CSSProperties) : undefined}
    >
      {/* Header */}
      <div className="flex min-w-0 items-start justify-between gap-3">
        <SecondaryButton
          className="min-w-0 flex-1 overflow-hidden"
          onClick={() => {
            try {
              const lang =
                typeof window !== "undefined" ? detectLanguage() : "en-GB";
              document.location.href = `/${lang}/${repo.name}`;
            } catch (e) {
              document.location.href = `/en-GB/${repo.name}`;
            }
          }}
        >
          <h3 className="min-w-0 truncate py-0 text-xl font-semibold text-(--color-text-primary) transition-colors duration-200 group-hover:text-(--color-primary) dark:text-(--color-dark-text-primary) dark:group-hover:text-(--color-dark-primary)">
            {repo.name}
          </h3>
        </SecondaryButton>

        {/* Direct anchor (no button wrapper): valid nesting + ≥24×24 tap target */}
        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${repo.name} on GitHub`}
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
            style={{
              width: "16px",
              height: "16px",
              color: "var(--color-accent-ice-dark)",
              fill: repo.stargazers_count > 0 ? "var(--color-accent-ice-dark)" : "none",
            }}
          />
          <span className="font-medium tabular-nums">{repo.stargazers_count}</span>

          {/* Language icon (local inline SVG) */}
          <div className="ml-3 flex gap-2">
            {iconSvg && (
              <span
                aria-hidden="true"
                className="inline-flex h-[22px] w-[22px] transition-transform duration-300 hover:scale-125 hover:rotate-3 dark:brightness-90 dark:contrast-125 [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: iconSvg }}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
