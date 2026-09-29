import React, { useEffect, useRef, useState } from "react";
import { GitBranch, Star, Flame } from "lucide-react";

interface GithubStatsProps {
  totalRepos: number;
  totalStars: number;
  /** Contributions over the last year (build-time calendar); card is omitted when null. */
  contributions?: number | null;
  /** Current locale — drives stat labels and the heatmap deep-link. */
  lang?: string;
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
  labelEs: string;
  icon: React.ReactNode;
  count: ReturnType<typeof useCountUp>;
  /** When set, the card renders as a link (e.g. to the full contribution heatmap). */
  href?: string;
  ariaLabel?: string;
};

export const GithubStats = ({
  totalRepos,
  totalStars,
  contributions = null,
  lang = "en-GB",
}: GithubStatsProps) => {
  const repos = useCountUp(totalRepos);
  const stars = useCountUp(totalStars);
  const contrib = useCountUp(contributions ?? 0);
  const isEs = lang === "es-MX";

  const items: StatItem[] = [
    {
      label: "Public repos",
      labelEs: "Repositorios",
      icon: <GitBranch size={16} aria-hidden />,
      count: repos,
    },
    {
      label: "Total stars",
      labelEs: "Estrellas",
      icon: <Star size={16} aria-hidden />,
      count: stars,
    },
    ...(contributions !== null
      ? [
          {
            label: "Contributions",
            labelEs: "Contribuciones",
            icon: <Flame size={16} aria-hidden />,
            count: contrib,
            href: `/${lang}/about#contributions`,
            ariaLabel: isEs
              ? "Ver actividad de contribuciones en la página Acerca de"
              : "View contribution activity on the About page",
          } satisfies StatItem,
        ]
      : []),
  ];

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
                {isEs ? item.labelEs : item.label}
              </span>
            </div>
          </>
        );

        return item.href ? (
          <a
            key={item.label}
            href={item.href}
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
