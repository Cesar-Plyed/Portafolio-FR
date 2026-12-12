import React, { useEffect, useMemo, useState } from "react";
import type { ContributionDay } from "@service/githubService";
import { fetchRecentEvents } from "@service/githubService";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

interface ContributionHeatmapProps {
  username: string;
  /** Full-year calendar fetched at build time (requires GITHUB_TOKEN). */
  initialDays?: ContributionDay[] | null;
  lang?: string;
}

type Status = "ready" | "loading" | "error";

const LEVEL_COLORS = [
  "bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)",
  "bg-indigo-200 dark:bg-indigo-950",
  "bg-indigo-400 dark:bg-indigo-800",
  "bg-indigo-600 dark:bg-indigo-600",
  "bg-indigo-700 dark:bg-indigo-400",
];

const WEEKDAY_INDEXES: ("heatmap.mon" | "heatmap.wed" | "heatmap.fri")[] = [
  "heatmap.mon",
  "heatmap.wed",
  "heatmap.fri",
];

const MONTH_KEYS = [
  "heatmap.month.01",
  "heatmap.month.02",
  "heatmap.month.03",
  "heatmap.month.04",
  "heatmap.month.05",
  "heatmap.month.06",
  "heatmap.month.07",
  "heatmap.month.08",
  "heatmap.month.09",
  "heatmap.month.10",
  "heatmap.month.11",
  "heatmap.month.12",
] as const;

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

  const i18n = lang === "es-MX" ? es : en;
  const t = {
    title: i18n["heatmap.title"],
    subtitleYear: i18n["heatmap.subtitleYear"],
    subtitleRecent: i18n["heatmap.subtitleRecent"],
    loading: i18n["heatmap.loading"],
    error: i18n["heatmap.error"],
    less: i18n["heatmap.less"],
    more: i18n["heatmap.more"],
    noTokenHint: i18n["heatmap.noTokenHint"],
    suffix: i18n["heatmap.contributions"],
    day: (n: number, date: string) =>
      i18n["heatmap.day"].replace("{n}", String(n)).replace("{date}", date),
  };
  const weekdayLabels = ["", i18n[WEEKDAY_INDEXES[0]], "", i18n[WEEKDAY_INDEXES[1]], "", i18n[WEEKDAY_INDEXES[2]], ""];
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
          label: i18n[MONTH_KEYS[month]],
        });
        lastLabelIndex = i;
      }
    });
    return labels;
  }, [weeks, i18n]);

  return (
    <section
      className="border border-(--color-line) bg-(--color-bg) p-5 dark:border-(--color-dark-line) dark:bg-(--color-dark-bg)"
      aria-label={t.title}
    >
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
          {t.title}
        </h2>
        <span className="text-sm font-medium tabular-nums text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)">
          {total.toLocaleString()}{" "}
          <span className="text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
            {t.suffix}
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
          <div className="focus-ring overflow-x-auto pb-2" tabIndex={0} role="group" aria-label={t.title}>
            <div className="inline-flex gap-3">
              {/* weekday labels */}
              <div className="grid grid-rows-7 gap-1 pr-1 pt-5 text-[10px] leading-none text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
                {weekdayLabels.map((label, i) => (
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
