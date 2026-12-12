import React, { useEffect, useMemo, useState } from "react";
import ProjectCard from "../atoms/cards/ProjectCard";
import type { GitHubRepository } from "@typings/github";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

type Props = {
  initialRepos?: GitHubRepository[];
  lang?: string;
};

export default function ListProjectsClient({
  initialRepos = [],
  lang = "en-GB",
}: Props) {
  const i18n = lang === "es-MX" ? es : en;
  const [repos, setRepos] = useState<GitHubRepository[]>(initialRepos || []);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<string>("all");
  const [filtersRestored, setFiltersRestored] = useState(false);

  // Unique languages across repos
  const languages = useMemo(
    () =>
      Array.from(
        new Set(
          repos.map((r) => r.language).filter((l): l is string => Boolean(l)),
        ),
      ).sort(),
    [repos],
  );

  // Restore filters from the URL (?lang=…&q=…#repositories deep links)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get("lang");
    const q = params.get("q");
    if (urlLang && (urlLang === "all" || languages.includes(urlLang))) {
      setLanguage(urlLang);
    }
    if (q) setQuery(q);
    setFiltersRestored(true);
  }, []);

  useEffect(() => {
    const handler = (e: any) => {
      if (e?.detail) {
        setRepos(Array.isArray(e.detail) ? e.detail : []);
      }
    };

    const handleFilter = (e: Event) => {
      const langParam = (e as CustomEvent<{ language?: string }>).detail?.language;
      if (langParam && (langParam === "all" || languages.includes(langParam))) {
        setLanguage(langParam);
      }
    };

    window.addEventListener("repos-updated", handler as EventListener);
    window.addEventListener("repos-filter", handleFilter);
    return () => {
      window.removeEventListener("repos-updated", handler as EventListener);
      window.removeEventListener("repos-filter", handleFilter);
    };
  }, [languages]);

  // Keep the URL shareable without reloading (replaceState keeps history clean).
  // Strict privacy mode: only the language filter is reflected in the URL —
  // search terms stay in component state and never reach history/server logs.
  useEffect(() => {
    if (!filtersRestored) return;
    const params = new URLSearchParams(window.location.search);
    if (language !== "all") params.set("lang", language);
    else params.delete("lang");
    params.delete("q");
    const search = params.toString();
    const next = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", next);
  }, [language, query, filtersRestored]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos.filter((r) => {
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q);
      const matchesLang = language === "all" || r.language === language;
      return matchesQuery && matchesLang;
    });
  }, [repos, query, language]);

  return (
    <div>
      {/* Search + filter controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={i18n["search.placeholder"]}
          aria-label={i18n["search.aria"]}
          className="w-full flex-1 rounded-lg border border-(--color-border) bg-(--color-bg-elevated) px-4 py-2.5 text-sm text-(--color-text-primary) shadow-sm transition-all duration-200 placeholder:text-(--color-text-muted) focus:border-(--color-primary) focus:shadow-glow dark:border-(--color-dark-border) dark:bg-(--color-dark-surface) dark:text-(--color-dark-text-primary) dark:placeholder:text-(--color-dark-text-muted) dark:focus:border-(--color-dark-primary)"
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label={i18n["search.filterAria"]}
          className="rounded-lg border border-(--color-border) bg-(--color-bg-elevated) px-4 py-2.5 text-sm text-(--color-text-primary) shadow-sm transition-all duration-200 focus:border-(--color-primary) focus:shadow-glow dark:border-(--color-dark-border) dark:bg-(--color-dark-surface) dark:text-(--color-dark-text-primary) dark:focus:border-(--color-dark-primary)"
        >
          <option value="all">{i18n["search.allLanguages"]}</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <p role="status" className="sr-only">
        {i18n["search.status"].replace("{n}", String(filtered.length))}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-(--color-border) p-10 text-center dark:border-(--color-dark-border)">
          <p className="text-sm text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
            {i18n["search.noMatch"].replace("{query}", query)}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setLanguage("all");
            }}
            className="mt-3 text-sm font-medium text-(--color-primary) hover:underline dark:text-(--color-dark-primary)"
          >
            {i18n["search.clear"]}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((repo) => (
            <div key={repo.name} className="reveal min-w-0">
              <ProjectCard repo={repo} lang={lang} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
