import type { GitHubDeploymentStatus, GitHubRepository } from "@typings/github";
import { useEffect, useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { fetchRepositories } from "@service/githubService";
import { buildHomepageDeployments } from "@shared/homeBuildData";
import { DEPLOYMENT_COUNT_EVENT } from "@shared/deploymentCount";
import en from "../../locales/en-GB.json";
import es from "../../locales/es-MX.json";
import detectLanguage from "@shared/languageDetector";

type Props = {
  initialRepos?: GitHubDeploymentStatus[];
  position?: "inline" | "right" | "bottom";
  /** Page locale; falls back to the browser language when omitted. */
  lang?: string;
  /** GitHub username for client-side fallback when build-time data is empty. */
  username?: string;
};

export const DeploymentsList = ({
  initialRepos,
  position = "inline",
  lang,
  username = "Cesar-Plyed",
}: Props) => {
  const hasInitial = Boolean(initialRepos && initialRepos.length > 0);
  const [deploymentsList, setDeploymentsList] = useState<GitHubDeploymentStatus[]>(
    initialRepos || [],
  );
  const [isLoading, setIsLoading] = useState(!hasInitial);
  const [isVisible, setIsVisible] = useState(position !== "bottom");
  const locale = lang ?? detectLanguage();
  const i18n = locale === "es-MX" ? es : en;
  const label = i18n["deploy.label"];
  const heading = i18n["deploy.heading"];
  // Include the visible count so the accessible name contains the visible text
  const toggleLabel = `${isVisible ? i18n["deploy.hide"] : i18n["deploy.show"]} (${deploymentsList.length})`;

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(DEPLOYMENT_COUNT_EVENT, {
        detail: deploymentsList.length,
      }),
    );
  }, [deploymentsList]);

  // Client-side fallback when build had no token or hit GitHub rate limit
  useEffect(() => {
    if (hasInitial) return;
    let cancelled = false;

    (async () => {
      setIsLoading(true);
      const repos = await fetchRepositories(username);
      if (cancelled) return;
      if (!(repos instanceof Error)) {
        setDeploymentsList(buildHomepageDeployments(repos));
      }
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [hasInitial, username]);

  // Keep deployments synced if repos are refreshed via custom DOM event
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<GitHubRepository[]>).detail;
      if (Array.isArray(detail)) {
        setDeploymentsList(buildHomepageDeployments(detail));
        setIsLoading(false);
      }
    };
    window.addEventListener("repos-updated", handler);
    return () => window.removeEventListener("repos-updated", handler);
  }, []);

  const stateLabels: Record<string, string> = {
    error: i18n["deploy.state.error"],
    failure: i18n["deploy.state.failure"],
    inactive: i18n["deploy.state.inactive"],
    in_progress: i18n["deploy.state.in_progress"],
    pending: i18n["deploy.state.pending"],
    queued: i18n["deploy.state.queued"],
    success: i18n["deploy.state.success"],
  };

  const renderDeploymentItem = (
    { state, environment_url, repository_url, repository_name }: GitHubDeploymentStatus,
    itemClassName: string,
  ) => (
    <li key={repository_url} className={itemClassName}>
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
            <span aria-hidden="true">—</span>
            <span className="sr-only">{i18n["deploy.noSite"]}</span>
          </span>
        )}
      </div>

      <span
        className={`shrink-0 border px-2 py-0.5 font-mono text-[11px] font-medium ${
          state === "success"
            ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
            : state === "failure" || state === "error"
              ? "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
              : "border-(--color-line) bg-(--color-paper) text-(--color-muted) dark:border-(--color-dark-line) dark:bg-(--color-dark-paper) dark:text-(--color-dark-muted)"
        }`}
      >
        {stateLabels[state] ?? state}
      </span>
    </li>
  );

  const toggleButton = (
    <button
      type="button"
      onClick={() => setIsVisible((visible) => !visible)}
      aria-expanded={isVisible}
      title={toggleLabel}
      className="focus-ring inline-flex cursor-pointer items-center gap-1.5 border border-(--color-line) bg-(--color-bg) px-3 py-1.5 font-mono text-xs font-medium text-(--color-text-secondary) transition-colors duration-200 hover:border-(--color-cobalt) hover:text-(--color-cobalt) dark:border-(--color-dark-line) dark:bg-(--color-dark-bg) dark:text-(--color-dark-text-secondary) dark:hover:border-(--color-dark-cobalt) dark:hover:text-(--color-dark-cobalt)"
    >
      <span
        className="inline-flex h-2 w-2 rounded-full bg-(--color-success)"
        aria-hidden="true"
      />
      <span className="sr-only">{toggleLabel}</span>
      <span>{deploymentsList.length}</span>
      {isVisible ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
    </button>
  );

  const listContent = isLoading ? (
    <p className="text-sm text-(--color-muted) dark:text-(--color-dark-muted)" aria-busy="true">
      {i18n["deploy.loading"]}
    </p>
  ) : deploymentsList.length === 0 ? (
    <p className="text-sm text-(--color-muted) dark:text-(--color-dark-muted)">
      {i18n["deploy.empty"]}
    </p>
  ) : (
    <ul className="grid gap-3 sm:grid-cols-2">
      {deploymentsList.map((deployment) =>
        renderDeploymentItem(
          deployment,
          "sheet-rule flex items-center justify-between bg-(--color-bg) p-4 text-sm transition-colors duration-200 hover:border-(--color-cobalt) dark:bg-(--color-dark-bg) dark:hover:border-(--color-dark-cobalt)",
        ),
      )}
    </ul>
  );

  // Inline section panel (Sheet 04 on the single main page)
  if (position === "inline") {
    return (
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-(--color-ink) dark:text-(--color-dark-ink)">
            {heading}
          </h2>
          {toggleButton}
        </div>
        {isVisible && listContent}
      </div>
    );
  }

  // Bottom docked panel (kept for backwards compatibility)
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
            <div className="max-h-64 overflow-y-auto">{listContent}</div>
          </div>
        )}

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
      {listContent}
    </div>
  );
};
