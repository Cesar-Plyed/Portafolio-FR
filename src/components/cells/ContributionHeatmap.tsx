import React, { useEffect, useMemo, useState } from "react";
import type { ContributionDay } from "@service/githubService";
import { fetchRecentEvents } from "@service/githubService";

interface ContributionHeatmapProps {
  username: string;
  /** Full-year calendar fetched at build time (requires GITHUB_TOKEN). */
  initialDays?: ContributionDay[] | null;
  lang?: string;
}

type Status = "ready" | "loading" | "error";

const LEVEL_COLORS = [
  "bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)",
  "bg-blue-200 dark:bg-blue-950",
  "bg-blue-400 dark:bg-blue-800",
  "bg-blue-600 dark:bg-blue-600",
  "bg-blue-700 dark:bg-blue-400",
];

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function buildWeeks(days: ContributionDay[]): ContributionDay[][] {
  if (days.length === 0) return [];
  const weeks: ContributionDay[][] = [];
  let current: ContributionDay[] = [];

  // pad the first week so columns start on Sunday
  const firstDow = new Date(days[0].date + "T00:00:00Z").getUTCDay();
  for (let i = 0; i < firstDow; i++) {
    current.push({ date: "", count: 0, level: 0 });
  }

  for (const day of days) {
    const dow = new Date(day.date + "T00:00:00Z").getUTCDay();
    if (dow === 0 && current.length > 0) {
      weeks.push(current);
      current = [];
    }
    current.push(day);
  }
  if (current.length > 0) weeks.push(current);
  return weeks;
}

export default function ContributionHeatmap({
  username,
  initialDays = null,
  lang = "en-GB",
}: ContributionHeatmapProps) {
  const [days, setDays] = useState<ContributionDay[] | null>(initialDays);
  const [status, setStatus] = useState<Status>(initialDays ? "ready" : "loading");

  const strings = {
    "en-GB": {
      title: "Contribution activity",
      subtitleYear: "Contributions in the last year",
      subtitleRecent: "Public activity in the last 90 days",
      loading: "Loading activity…",
      error: "Couldn't load contribution activity right now.",
      less: "Less",
      more: "More",
      noTokenHint:
        "Full-year calendar requires a GITHUB_TOKEN at build time — showing recent public events instead.",
      day: (n: number, date: string) => `${n} contributions on ${date}`,
    },
    "es-MX": {
      title: "Actividad de contribuciones",
      subtitleYear: "Contribuciones en el último año",
      subtitleRecent: "Actividad pública en los últimos 90 días",
      loading: "Cargando actividad…",
      error: "No se pudo cargar la actividad en este momento.",
      less: "Menos",
      more: "Más",
      noTokenHint:
        "El calendario completo requiere un GITHUB_TOKEN al compilar — se muestran eventos públicos recientes.",
      day: (n: number, date: string) => `${n} contribuciones el ${date}`,
    },
  };
  const t = strings[lang as keyof typeof strings] || strings["en-GB"];
  const isFullYear = initialDays !== null && (initialDays?.length ?? 0) > 360;

  useEffect(() => {
    if (initialDays) return;
    let cancelled = false;

    (async () => {
      setStatus("loading");
      const result = await fetchRecentEvents(username);
      if (cancelled) return;
      if (result instanceof Error) {
        setStatus("error");
      } else {
        setDays(result);
        setStatus("ready");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [username, initialDays]);

  const weeks = useMemo(() => buildWeeks(days ?? []), [days]);
  const total = useMemo(
    () => (days ?? []).reduce((sum, d) => sum + d.count, 0),
    [days],
  );

  // month labels above the grid
  const monthLabels = useMemo(() => {
    const labels: { index: number; label: string }[] = [];
    let lastMonth = -1;
    let lastLabelIndex = -Infinity;
    weeks.forEach((week, i) => {
      const firstDay = week.find((d) => d.date);
      if (!firstDay) return;
      const month = new Date(firstDay.date + "T00:00:00Z").getUTCMonth();
      if (month !== lastMonth) {
        lastMonth = month;
        // Columns are only 16px apart — skip labels that would overlap
        // the previous one (e.g. a year starting Sep 28 puts "Sep" and
        // "Oct" in adjacent columns).
        if (i - lastLabelIndex < 2) return;
        labels.push({
          index: i,
          label: new Date(firstDay.date + "T00:00:00Z").toLocaleString(
            lang === "es-MX" ? "es-MX" : "en-GB",
            { month: "short", timeZone: "UTC" },
          ),
        });
        lastLabelIndex = i;
      }
    });
    return labels;
  }, [weeks, lang]);

  return (
    <section
      className="animate-entrance rounded-xl border border-(--color-border) bg-(--color-bg-elevated) p-6 shadow-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-surface)"
      aria-label={t.title}
    >
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
          {t.title}
        </h2>
        <span className="text-sm font-medium tabular-nums text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)">
          {total.toLocaleString()}{" "}
          <span className="text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
            {lang === "es-MX" ? "contribuciones" : "contributions"}
          </span>
        </span>
      </div>
      <p className="mb-4 text-sm text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
        {isFullYear ? t.subtitleYear : t.subtitleRecent}
      </p>

      {status === "loading" ? (
        <div
          className="h-32 w-full animate-pulse rounded-lg bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)"
          aria-busy="true"
        >
          <span className="sr-only">{t.loading}</span>
        </div>
      ) : status === "error" ? (
        <p className="text-sm text-(--color-error) dark:text-(--color-error)">
          {t.error}
        </p>
      ) : weeks.length === 0 ? (
        <p className="text-sm text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
          {t.error}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto pb-2">
            <div className="inline-flex gap-3">
              {/* weekday labels */}
              <div className="grid grid-rows-7 gap-1 pr-1 pt-5 text-[10px] leading-none text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
                {WEEKDAY_LABELS.map((label, i) => (
                  <span key={i} className="flex h-3 items-center">
                    {label}
                  </span>
                ))}
              </div>

              <div>
                {/* month labels */}
                <div className="relative mb-1 h-4 text-[10px] leading-none text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
                  {monthLabels.map(({ index, label }) => (
                    <span
                      key={`${index}-${label}`}
                      className="absolute top-0"
                      style={{ left: `calc(${index} * (0.75rem + 0.25rem))` }}
                    >
                      {label}
                    </span>
                  ))}
                </div>

                {/* grid: columns = weeks, rows = days */}
                <div
                  className="grid grid-flow-col grid-rows-7 gap-1"
                  role="img"
                  aria-label={`${t.title}: ${total}`}
                >
                  {weeks.flat().map((day, i) =>
                    day.date ? (
                      <span
                        key={day.date}
                        title={t.day(day.count, day.date)}
                        className={`h-3 w-3 rounded-[3px] transition-transform duration-150 hover:scale-125 ${LEVEL_COLORS[day.level]}`}
                      />
                    ) : (
                      <span key={`pad-${i}`} className="h-3 w-3" />
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* legend */}
          <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
            <span>{t.less}</span>
            {LEVEL_COLORS.map((color) => (
              <span key={color} className={`h-3 w-3 rounded-[3px] ${color}`} />
            ))}
            <span>{t.more}</span>
          </div>

          {!isFullYear && (
            <p className="mt-3 text-xs leading-relaxed text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
              {t.noTokenHint}
            </p>
          )}
        </>
      )}
    </section>
  );
}
