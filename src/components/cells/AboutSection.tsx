import React from "react";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";

interface AboutSectionProps {
  lang?: string;
  /** Repo languages present in the portfolio — badges matching one become filter links. */
  languages?: string[];
}

const TECHS = [
  "Java",
  "PHP",
  "C#",
  "JavaScript",
  "React",
  "Angular",
  "Laravel",
  "Microservices",
  "Scrum",
  "AI Tools",
];

export const AboutSection = ({
  lang = "en-GB",
  languages = [],
}: AboutSectionProps) => {
  const i18n = lang === "es-MX" ? es : en;
  const languageSet = new Set(languages.map((l) => l.toLowerCase()));

  const badgeClasses =
    "rounded-full border border-(--color-border) bg-(--color-bg-muted) px-3 py-1 text-xs font-medium text-(--color-text-secondary) transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:text-(--color-primary) dark:border-(--color-dark-border) dark:bg-(--color-dark-surface-elevated) dark:text-(--color-dark-text-secondary) dark:hover:border-(--color-dark-primary) dark:hover:text-(--color-dark-primary)";

  return (
    <div className="rounded-xl border border-(--color-border) bg-(--color-bg-elevated) p-6 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-8 dark:border-(--color-dark-border) dark:bg-(--color-dark-surface)">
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

      {/* Tech stack badges — linked ones jump to the filtered repository list */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TECHS.map((tech) =>
          languageSet.has(tech.toLowerCase()) ? (
            <a
              key={tech}
              href={`/${lang}/?lang=${encodeURIComponent(tech)}#repositories`}
              className={badgeClasses}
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

      <a
        href={`/${lang}/about`}
        className="mt-6 inline-block text-sm font-medium text-(--color-primary) transition-colors hover:text-(--color-primary-hover) dark:text-(--color-dark-primary) dark:hover:text-(--color-dark-primary-hover)"
      >
        {i18n.home.readMore || "Read more"} →
      </a>
    </div>
  );
};
