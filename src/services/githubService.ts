import type { GitHubDeploymentStatus } from "@typings/github";
import type { GitHubRepository } from "../types/github";

// Helper function to handle potential errors
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Unknown error occurred";
}

// Build headers including an optional GitHub token.
// In a server context you can set GITHUB_TOKEN as an env var. In client
// code you would need to expose a value with the `VITE_` prefix (e.g.
// VITE_GITHUB_TOKEN) which will be bundled into the browser code.  
//
// A 403 from GitHub usually means you’ve hit the unauthenticated rate
// limit (60 requests/hour) or the token is missing/invalid.  Logging the
// full response body helps with debugging.
function makeGitHubHeaders(): Record<string, string> {
  let token: string | undefined;

  if (typeof process !== 'undefined' && process.env.GITHUB_TOKEN) {
    token = process.env.GITHUB_TOKEN;
  }
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // Vite prefixes env vars exposed to the client with VITE_
    token = token || (import.meta.env.GITHUB_TOKEN as string) || (import.meta.env.VITE_GITHUB_TOKEN as string);
  }

  return token ? { Authorization: `token ${token}` } : {};
}

export const fetchRepositories = async (username: string): Promise<GitHubRepository[] | Error> => {
  try {
    const url = `https://api.github.com/users/${username}/repos`;
    const response = await fetch(url, { headers: makeGitHubHeaders() });

    if (!response.ok) {
      let msg = `GitHub API responded with status: ${response.status}`;
      if (response.status === 403) {
        try {
          const body = await response.json();
          msg += ` – ${body?.message || 'forbidden'}`;
        } catch {}
      }
      throw new Error(msg);
    }

    const data: Array<GitHubRepository> = await response.json();
    return data;

  } catch (error) {
    return new Error(getErrorMessage(error));
  }
};

export const fetchRepositoryLanguages = async (
  username: string,
  repo: string
): Promise<Record<string, number> | Error> => {
  try {
    const url = `https://api.github.com/repos/${username}/${repo}/languages`;
    const response = await fetch(url, { headers: makeGitHubHeaders() });

    if (!response.ok) {
      let msg = `GitHub API responded with status: ${response.status}`;
      if (response.status === 403) {
        try {
          const body = await response.json();
          msg += ` – ${body?.message || 'forbidden'}`;
        } catch {}
      }
      throw new Error(msg);
    }

    const data: Record<string, number> = await response.json();
    return data;

  } catch (error) {
    return new Error(getErrorMessage(error));
  }
};

export const fetchLatestDeploymentUrl = async (
  username: string,
  repo: string
): Promise<string | null | Error> => {
  const deployment = await fetchLatestDeploymentStatus(username, repo);
  if (deployment instanceof Error || deployment === null) {
    return deployment;
  }

  return deployment.environment_url || deployment.target_url || null;
};

export const fetchLatestDeploymentStatus = async (
  username: string,
  repo: string
): Promise<GitHubDeploymentStatus | null | Error> => {
  try {
    const deploymentsUrl = `https://api.github.com/repos/${username}/${repo}/deployments`;
    const response = await fetch(deploymentsUrl, { headers: makeGitHubHeaders() });

    if (!response.ok) {
      let msg = `GitHub API responded with status: ${response.status}`;
      if (response.status === 403) {
        try {
          const body = await response.json();
          msg += ` – ${body?.message || 'forbidden'}`;
        } catch {}
      }
      throw new Error(msg);
    }

    const deployments = await response.json();
    if (!Array.isArray(deployments) || deployments.length === 0) {
      return null; 
    }

    const latestDeployment = deployments[0];
    const statusesUrl = latestDeployment.statuses_url;

    const statusResponse = await fetch(statusesUrl, { headers: makeGitHubHeaders() });

    if (!statusResponse.ok) {
      throw new Error(`GitHub API responded with status: ${statusResponse.status}`);
    }

    const statuses: GitHubDeploymentStatus[] = await statusResponse.json();

    const currentStatus = statuses.find(s => s.environment_url || s.target_url);

    return currentStatus || null;

  } catch (error) {
    return new Error(getErrorMessage(error));
  }
};

/** True when a GitHub token is available (build-time or client bundle). */
export function hasGitHubToken(): boolean {
  if (typeof process !== 'undefined' && process.env.GITHUB_TOKEN) return true;
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return Boolean(import.meta.env.GITHUB_TOKEN || import.meta.env.VITE_GITHUB_TOKEN);
  }
  return false;
}

/**
 * Rewrites heading levels inside a README fragment so that:
 *  - no `h1` survives (the detail page already has its own `h1`), and
 *  - levels never skip downward (a raw `h1` → `h3` jump fails Lighthouse's
 *    `heading-order` accessibility audit).
 * Pure string processing, so it works during build (Node) and client-side.
 */
export function normalizeReadmeHeadings(html: string, startLevel = 2): string {
  const TAG = /<(\/)?h([1-6])(\b[^>]*)>/g;

  // Pass 1: compute the normalized level for every opening tag, in document order.
  const openLevels: number[] = [];
  let last = startLevel;
  for (const match of html.matchAll(TAG)) {
    if (match[1]) continue; // closing tag — skip
    let level = Number(match[2]);
    if (level < 2) level = 2; // never introduce a second h1
    if (level > last + 1) level = last + 1; // never skip a level
    last = level;
    openLevels.push(level);
  }
  if (openLevels.length === 0) return html;

  // Pass 2: rewrite tags; the k-th closing tag pairs with the k-th opening tag.
  let openIdx = 0;
  let closeIdx = 0;
  return html.replace(
    TAG,
    (_m, close: string | undefined, digits: string, rest: string) => {
      if (close) {
        const level = openLevels[closeIdx++] ?? Number(digits);
        return `</h${level}>`;
      }
      const level = openLevels[openIdx++];
      return `<h${level}${rest}>`;
    },
  );
}

/**
 * Fetch the repository README as GitHub's rendered HTML.
 * Returns `null` when the repo has no README, or an `Error` on failure.
 * The HTML comes straight from GitHub's sanitizer, so it is safe to render.
 * Heading levels are normalized for page-level accessibility.
 */
export const fetchReadmeHtml = async (
  username: string,
  repo: string
): Promise<string | null | Error> => {
  try {
    const url = `https://api.github.com/repos/${username}/${repo}/readme`;
    const response = await fetch(url, {
      headers: { ...makeGitHubHeaders(), Accept: "application/vnd.github.html" },
    });

    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`GitHub API responded with status: ${response.status}`);
    }

    return normalizeReadmeHeadings(await response.text());
  } catch (error) {
    return new Error(getErrorMessage(error));
  }
};

export interface ContributionDay {
  /** ISO date, e.g. 2026-09-29 */
  date: string;
  /** Number of contributions that day */
  count: number;
  /** Intensity level 0–4 */
  level: number;
}

function levelFromCount(count: number, max: number): number {
  if (count <= 0) return 0;
  if (max <= 0) return 1;
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

/**
 * Full-year contribution calendar via GitHub's GraphQL API.
 * Requires GITHUB_TOKEN (GraphQL is never unauthenticated).
 * Returns `null` when no token is configured, or an `Error` on failure.
 */
export const fetchContributionCalendar = async (
  username: string
): Promise<ContributionDay[] | null | Error> => {
  if (!hasGitHubToken()) return null;

  try {
    const query = `
      query ($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                }
              }
            }
          }
        }
      }`;

    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...makeGitHubHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: username } }),
    });

    if (!response.ok) {
      throw new Error(`GitHub GraphQL responded with status: ${response.status}`);
    }

    const payload = await response.json();
    if (payload.errors?.length) {
      throw new Error(payload.errors[0]?.message || "GraphQL error");
    }

    const days: { date: string; contributionCount: number }[] =
      payload.data?.user?.contributionsCollection?.contributionCalendar?.weeks?.flatMap(
        (week: any) => week.contributionDays
      ) ?? [];

    const max = days.reduce((m, d) => Math.max(m, d.contributionCount), 0);

    return days.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: levelFromCount(d.contributionCount, max),
    }));
  } catch (error) {
    return new Error(getErrorMessage(error));
  }
};

/**
 * Token-free fallback: recent public activity from the REST events API
 * (covers roughly the last 90 days, capped at 300 events).
 * Returns an `Error` on failure.
 */
export const fetchRecentEvents = async (
  username: string
): Promise<ContributionDay[] | Error> => {
  try {
    const url = `https://api.github.com/users/${username}/events?per_page=300`;
    const response = await fetch(url, { headers: makeGitHubHeaders() });

    if (!response.ok) {
      throw new Error(`GitHub API responded with status: ${response.status}`);
    }

    const events: Array<{ created_at: string }> = await response.json();
    if (!Array.isArray(events)) return [];

    const counts = new Map<string, number>();
    for (const event of events) {
      const day = event.created_at?.slice(0, 10);
      if (!day) continue;
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }

    const today = new Date();
    const days: { date: string; count: number }[] = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({ date: iso, count: counts.get(iso) ?? 0 });
    }

    const max = days.reduce((m, d) => Math.max(m, d.count), 0);

    return days.map((d) => ({
      date: d.date,
      count: d.count,
      level: levelFromCount(d.count, max),
    }));
  } catch (error) {
    return new Error(getErrorMessage(error));
  }
};