import type { GitHubDeploymentStatus } from "@typings/github";
import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";
import detectLanguage from "@shared/languageDetector";

type Props = {
  initialRepos?: GitHubDeploymentStatus[];
  position?: "right" | "bottom";
  /** Page locale; falls back to the browser language when omitted. */
  lang?: string;
};

export const DeploymentsList = ({
  initialRepos,
  position = "right",
  lang,
}: Props) => {
  const [deploymentsList] = useState<GitHubDeploymentStatus[]>(
    initialRepos || [],
  );
  const [isVisible, setIsVisible] = useState(position !== "bottom");
  const locale = lang ?? detectLanguage();
  const i18n = locale === "es-MX" ? es : en;
  const label = i18n["deploy.label"];
  const heading = i18n["deploy.heading"];
  // Include the visible count so the accessible name contains the visible text
  const toggleLabel = `${isVisible ? i18n["deploy.hide"] : i18n["deploy.show"]} (${deploymentsList.length})`;

  const toggleButton = (
    <button
      type="button"
      onClick={() => setIsVisible((visible) => !visible)}
      aria-label={toggleLabel}
      aria-expanded={isVisible}
      title={toggleLabel}
      className="inline-flex items-center gap-1.5 rounded-md border border-(--color-border) bg-(--color-bg-elevated) px-3 py-1.5 text-sm font-medium text-(--color-text-secondary) shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:text-(--color-primary) hover:shadow-md dark:border-(--color-dark-border) dark:bg-(--color-dark-surface) dark:text-(--color-dark-text-secondary) dark:hover:border-(--color-dark-primary) dark:hover:text-(--color-dark-primary)"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--color-success) opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-(--color-success)" />
      </span>
      {deploymentsList.length}
      {isVisible ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
    </button>
  );

  // Bottom docked panel (default for main page)
  if (position === "bottom") {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4 sm:px-6 lg:px-8">
        {isVisible && (
          <div className="animate-slide-up mx-auto max-w-5xl rounded-xl border border-(--color-border) bg-(--color-bg-elevated)/95 p-4 shadow-lg backdrop-blur-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-surface)/95">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
                {heading}
              </h3>
              {toggleButton}
            </div>

            <ul className="grid max-h-64 gap-3 overflow-y-auto sm:grid-cols-2">
              {deploymentsList.map(
                ({ state, environment_url, repository_url, repository_name }) => (
                  <li
                    key={repository_url}
                    className="flex items-center justify-between rounded-lg border border-(--color-border) bg-(--color-bg) p-3 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-bg)"
                  >
                    <div className="flex min-w-0 flex-col pr-2">
                      <span className="truncate font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
                        {repository_name || repository_url}
                      </span>
                      {environment_url ? (
                        <a
                          href={environment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-xs text-(--color-primary) hover:underline dark:text-(--color-dark-primary)"
                        >
                          {label}
                        </a>
                      ) : (
                        <span className="text-xs text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
                          —
                        </span>
                      )}
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                        state === "success"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : state === "failure" || state === "error"
                            ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                            : "bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300"
                      }`}
                    >
                      {state}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

        {/* Collapsed pill */}
        {!isVisible && (
          <div className="mx-auto flex max-w-5xl justify-end">
            {toggleButton}
          </div>
        )}
      </div>
    );
  }

  // Original right-side panel
  if (!isVisible) {
    return <div className="flex justify-end">{toggleButton}</div>;
  }

  return (
    <div className="rounded-xl border border-(--color-border) bg-(--color-bg-elevated) p-4 shadow-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-surface)">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
          {heading}
        </h3>
        {toggleButton}
      </div>

      <ul className="space-y-3">
        {deploymentsList.map(
          ({ state, environment_url, repository_url, repository_name }) => (
            <li
              key={repository_url}
              className="flex items-center justify-between rounded-lg border border-(--color-border) bg-(--color-bg) p-3 text-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-surface-elevated)"
            >
              <div className="flex min-w-0 flex-col pr-2">
                <span className="truncate font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
                  {repository_name || repository_url}
                </span>
                {environment_url ? (
                  <a
                    href={environment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-xs text-(--color-primary) hover:underline dark:text-(--color-dark-primary)"
                  >
                    {label}
                  </a>
                ) : (
                  <span className="text-xs text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
                    —
                  </span>
                )}
              </div>

              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                  state === "success"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : state === "failure" || state === "error"
                      ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                      : "bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300"
                }`}
              >
                {state}
              </span>
            </li>
          ),
        )}
      </ul>
    </div>
  );
};
