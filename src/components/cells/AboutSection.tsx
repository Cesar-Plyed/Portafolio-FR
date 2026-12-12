import React from "react";
import { navigateToSection } from "@shared/sectionNavigation";
import { PROFILE_TECHS, STRENGTH_KEYS } from "../../data/profileHighlights";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

interface AboutSectionProps {
  lang?: string;
  /** Repo languages present in the portfolio — badges matching one become filter links. */
  languages?: string[];
}

export const AboutSection = ({
  lang = "en-GB",
  languages = [],
}: AboutSectionProps) => {
  const i18n = lang === "es-MX" ? es : en;
  const languageSet = new Set(languages.map((l) => l.toLowerCase()));
  const languageByLower = new Map(
    languages.map((l) => [l.toLowerCase(), l]),
  );

  const badgeClasses =
    "border border-(--color-line) bg-(--color-bg) px-3 py-1 font-mono text-xs text-(--color-text-secondary) transition-colors duration-200 hover:border-(--color-cobalt) hover:text-(--color-cobalt) dark:border-(--color-dark-line) dark:bg-(--color-dark-bg) dark:text-(--color-dark-text-secondary) dark:hover:border-(--color-dark-cobalt) dark:hover:text-(--color-dark-cobalt)";

  const handleTechClick = (e: React.MouseEvent<HTMLAnchorElement>, tech: string) => {
    const matched = languageByLower.get(tech.toLowerCase());
    if (!matched || typeof window === "undefined") return;
    if (window.location.pathname === `/${lang}/` || window.location.pathname === `/${lang}`) {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("repos-filter", { detail: { language: matched } }));
      navigateToSection(lang, "repositories");
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <span
          className="inline-block h-2 w-2 rounded-full bg-(--color-success)"
          aria-hidden="true"
        />
        <h2 className="text-2xl font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
          {i18n["about.title"]}
        </h2>
      </div>

      <p className="max-w-3xl text-base leading-relaxed text-(--color-text-secondary) dark:text-(--color-dark-text-secondary)">
        {i18n["about.description"]}
      </p>

      {/* Core strengths */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {STRENGTH_KEYS.map((key) => (
          <div
            key={key}
            className="flex items-start gap-3 border border-(--color-line) bg-(--color-bg) p-4 dark:border-(--color-dark-line) dark:bg-(--color-dark-bg)"
          >
            <span
              className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-(--color-cobalt) dark:bg-(--color-dark-cobalt)"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
              {i18n[key]}
            </span>
          </div>
        ))}
      </div>

      {/* Tech stack badges — linked ones filter and jump to the repository list */}
      <div className="mt-6 flex flex-wrap gap-2">
        {PROFILE_TECHS.map((tech) =>
          languageSet.has(tech.toLowerCase()) ? (
            <a
              key={tech}
              href={`/${lang}/?lang=${encodeURIComponent(languageByLower.get(tech.toLowerCase()) ?? tech)}`}
              onClick={(e) => handleTechClick(e, tech)}
              className={`focus-ring ${badgeClasses}`}
            >
              {tech}
            </a>
          ) : (
            <span key={tech} className={badgeClasses}>
              {tech}
            </span>
          ),
        )}
      </div>
    </div>
  );
};
