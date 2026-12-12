import React, { useEffect, useRef, useState } from "react";
import { GitBranch, Star, Flame } from "lucide-react";
import { navigateToSection } from "@shared/sectionNavigation";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

interface GithubStatsProps {
  totalRepos: number;
  totalStars: number;
  /** Contributions over the last year (build-time calendar); card is omitted when null. */
  contributions?: number | null;
  /** Current locale — drives stat labels and the heatmap deep-link. */
  lang?: string;
  /** "cards" keeps the original dashboard markup; "readout" is a mono title-block row. */
  variant?: "cards" | "readout";
}

/** Animate a number from 0 to target when the element scrolls into view. */
function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            // ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { value, ref };
}

type StatItem = {
  label: string;
  icon: React.ReactNode;
  count: ReturnType<typeof useCountUp>;
  /** When set, the card renders as a link/action to a page section. */
  href?: string;
  sectionId?: string;
  ariaLabel?: string;
};

export const GithubStats = ({
  totalRepos,
  totalStars,
  contributions = null,
  lang = "en-GB",
  variant = "cards",
}: GithubStatsProps) => {
  const i18n = lang === "es-MX" ? es : en;
  const repos = useCountUp(totalRepos);
  const stars = useCountUp(totalStars);
  const contrib = useCountUp(contributions ?? 0);

  const items: StatItem[] = [
    {
      label: i18n["stats.repos"],
      icon: <GitBranch size={16} aria-hidden />,
      count: repos,
    },
    {
      label: i18n["stats.stars"],
      icon: <Star size={16} aria-hidden />,
      count: stars,
    },
    ...(contributions !== null
      ? [
          {
            label: i18n["stats.contributions"],
            icon: <Flame size={16} aria-hidden />,
            count: contrib,
            href: `/${lang}/`,
            sectionId: "contributions",
            ariaLabel: i18n["stats.contributionsAria"],
          } satisfies StatItem,
        ]
      : []),
  ];

  // Readout: one borderless mono row for the drawing's title block.
  // No icons, no transforms, no rounded corners, no shadows.
  if (variant === "readout") {
    const readoutBody = (item: StatItem) => (
      <>
        <span ref={item.count.ref} className="tabular-nums">
          {item.count.value.toLocaleString()}
        </span>
        <span className="ml-1.5 text-xs text-(--color-muted) dark:text-(--color-dark-muted)">
          {item.label}
        </span>
      </>
    );

    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-(--color-ink) dark:text-(--color-dark-ink)">
        {items.map((item, index) => (
          <React.Fragment key={item.label}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="h-3 w-px shrink-0 bg-(--color-line) dark:bg-(--color-dark-line)"
              />
            )}
            {item.href ? (
              <a
                href={item.href}
                onClick={(e) => {
                  if (item.sectionId) {
                    e.preventDefault();
                    navigateToSection(lang, item.sectionId);
                  }
                }}
                aria-label={item.ariaLabel}
                className="underline underline-offset-2 hover:text-(--color-cobalt) dark:hover:text-(--color-dark-cobalt)"
              >
                {readoutBody(item)}
              </a>
            ) : (
              <span>{readoutBody(item)}</span>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  const cardClasses =
    "flex items-center gap-3 rounded-lg border border-(--color-border) bg-(--color-bg-elevated) px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-surface) dark:hover:border-(--color-dark-primary)";

  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => {
        const body = (
          <>
            <span className="text-(--color-primary) dark:text-(--color-dark-primary)">
              {item.icon}
            </span>
            <div className="flex flex-col leading-tight">
              <span
                ref={item.count.ref}
                className="text-lg font-semibold tabular-nums text-(--color-text-primary) dark:text-(--color-dark-text-primary)"
              >
                {item.count.value.toLocaleString()}
              </span>
              <span className="text-xs text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
                {item.label}
              </span>
            </div>
          </>
        );

        return item.href ? (
          <a
            key={item.label}
            href={item.href}
            onClick={(e) => {
              if (item.sectionId) {
                e.preventDefault();
                navigateToSection(lang, item.sectionId);
              }
            }}
            aria-label={item.ariaLabel}
            className={cardClasses}
          >
            {body}
          </a>
        ) : (
          <div key={item.label} className={cardClasses}>
            {body}
          </div>
        );
      })}
    </div>
  );
};
