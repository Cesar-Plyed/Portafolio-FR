export interface GitHubRepository {
    id: number;
    name: string;
    description: string | null;
    stargazers_count: number;
    html_url: string ;
    language?: string | null;
    /** Repo topics (returned by the standard list API) */
    topics?: string[];
    /** License metadata (null when unlicensed) */
    license?: { name?: string | null; spdx_id?: string | null } | null;
    /** ISO timestamp of last activity */
    updated_at?: string;
    /** Project homepage URL, if set */
    homepage?: string | null;
}

export interface RepositoryName{
    name: string
}

export interface GitHubDeploymentStatus {
  id: number;
  state: string;
  environment_url?: string;
  target_url?: string;
  repository_url?: string;
  repository_name?: string;
}