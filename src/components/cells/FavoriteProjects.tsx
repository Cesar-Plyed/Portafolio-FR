import SecondaryButton from "@components/atoms/buttons/SecondaryButton";
import ProjectCard from "@components/atoms/cards/ProjectCard";
import type { GitHubRepository } from "@typings/github";
import React, { useEffect, useState } from "react";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

interface FavoriteProjectsProps {
  /**
   * one or more repository names (case-insensitive) that should be shown
   * as "favorites".
   * if omitted or empty, all repositories are rendered.
   */
  favoriteNames?: string[];
  initialRepos?: GitHubRepository[];
  lang?: string;
}

export const FavoriteProjects = ({
  favoriteNames,
  initialRepos = [],
  lang = "en-GB",
}: FavoriteProjectsProps) => {
  const i18n = lang === "es-MX" ? es : en;
  const [repos, setRepos] = useState<GitHubRepository[]>(initialRepos);

  useEffect(() => {
    const handler = (e: any) => {
      if (Array.isArray(e?.detail)) {
        setRepos(Array.isArray(e.detail) ? e.detail : []);
      }
    };

    window.addEventListener("repos-updated", handler as EventListener);
    return () =>
      window.removeEventListener("repos-updated", handler as EventListener);
  }, []);

  // filter using the `favoriteNames` array if provided
  const filtered =
    favoriteNames && favoriteNames.length > 0
      ? repos.filter((r) =>
          favoriteNames.some((fn) => fn.toLowerCase() === r.name.toLowerCase()),
        )
      : repos;

  if (filtered.length === 0) {
    return (
      <div className="grid w-full grid-cols-1 place-items-center gap-6 rounded-xl border border-dashed border-(--color-border) p-8 md:grid-cols-2 lg:grid-cols-3 dark:border-(--color-dark-border)">
        <p className="col-span-full text-sm text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
          {i18n["favorites.empty"]}
        </p>
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
      {filtered.map((repo, i) => (
        <div key={repo.id} className="h-full">
          <ProjectCard repo={repo} index={i} lang={lang} />
        </div>
      ))}
    </div>
  );
};
