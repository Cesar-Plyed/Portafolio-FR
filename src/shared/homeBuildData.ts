import {
  fetchContributionCalendar,
  fetchLatestDeploymentStatus,
  fetchRepositories,
  hasGitHubToken,
  type ContributionDay,
} from "@service/githubService";
import type { GitHubDeploymentStatus, GitHubRepository } from "@typings/github";

export interface HomeBuildData {
  repos: GitHubRepository[];
  calendarDays: ContributionDay[] | null;
  totalContributions: number | null;
  deployments: GitHubDeploymentStatus[];
}

const buildCache = new Map<string, Promise<HomeBuildData>>();

export function normalizeHomepageUrl(homepage?: string | null): string {
  const trimmed = (homepage ?? "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
}

function repoToDeployment(repo: GitHubRepository): GitHubDeploymentStatus | null {
  const visitUrl = normalizeHomepageUrl(repo.homepage);
  if (!visitUrl) return null;
  return {
    id: repo.id,
    state: "success",
    environment_url: visitUrl,
    target_url: visitUrl,
    repository_url: repo.html_url,
    repository_name: repo.name,
  };
}

/** Derive deployment entries directly from repository homepage URLs (token-free fallback). */
export function buildHomepageDeployments(
  repos: GitHubRepository[],
): GitHubDeploymentStatus[] {
  return repos
    .map(repoToDeployment)
    .filter((entry): entry is GitHubDeploymentStatus => entry !== null);
}

async function loadHomeBuildData(username: string): Promise<HomeBuildData> {
  const [repositories, calendar] = await Promise.all([
    fetchRepositories(username),
    fetchContributionCalendar(username),
  ]);

  const repos: GitHubRepository[] =
    repositories instanceof Error ? [] : repositories;

  const calendarDays =
    calendar && !(calendar instanceof Error) ? calendar : null;

  const totalContributions = calendarDays
    ? calendarDays.reduce((sum, day) => sum + day.count, 0)
    : null;

  let deployments: GitHubDeploymentStatus[];
  if (hasGitHubToken()) {
    const deploymentResults = await Promise.all(
      repos.map(async (repo): Promise<GitHubDeploymentStatus | null> => {
        const deployment = await fetchLatestDeploymentStatus(
          username,
          repo.name,
        );
        if (!deployment || deployment instanceof Error) {
          return repoToDeployment(repo);
        }

        // "Visit site" opens the published page (repo.homepage) — GitHub's
        // environment_url for Vercel is an internal deployment-hash URL (or empty),
        // which is not the page actually published.
        const visitUrl =
          normalizeHomepageUrl(repo.homepage) ||
          deployment.environment_url ||
          "";

        return {
          ...deployment,
          environment_url: visitUrl,
          repository_url: deployment.repository_url || repo.html_url,
          repository_name: repo.name,
        };
      }),
    );

    deployments = deploymentResults.filter(
      (deployment): deployment is GitHubDeploymentStatus => deployment !== null,
    );
  } else {
    deployments = buildHomepageDeployments(repos);
  }

  return { repos, calendarDays, totalContributions, deployments };
}

/**
 * Fetches home-page GitHub data once per production build so all locale routes
 * share the same repositories, contribution total, and deployment statuses.
 */
export function getHomeBuildData(username: string): Promise<HomeBuildData> {
  if (import.meta.env.PROD) {
    const cached = buildCache.get(username);
    if (cached) return cached;
  }

  const pending = loadHomeBuildData(username);
  if (import.meta.env.PROD) {
    buildCache.set(username, pending);
  }
  return pending;
}
