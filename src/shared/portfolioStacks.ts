import type { GitHubRepository } from "@typings/github";

export interface PortfolioStack {
  id: string;
  label: string;
  projectNames: string[];
}

type StackDefinition = Omit<PortfolioStack, "projectNames"> & {
  matches: (
    repo: Pick<GitHubRepository, "language" | "description">,
  ) => boolean;
};

const stackDefinitions: StackDefinition[] = [
  {
    id: "kotlin",
    label: "Kotlin",
    matches: (repo) => repo.language?.toLowerCase() === "kotlin",
  },
  {
    id: "java",
    label: "Java",
    matches: (repo) => repo.language?.toLowerCase() === "java",
  },
  {
    id: "spring-boot",
    label: "Spring Boot",
    matches: (repo) =>
      (repo.description ?? "").toLowerCase().includes("spring boot"),
  },
  {
    id: "micronaut",
    label: "Micronaut",
    matches: (repo) =>
      (repo.description ?? "").toLowerCase().includes("micronaut"),
  },
  {
    id: "flutter",
    label: "Flutter",
    matches: (repo) =>
      (repo.description ?? "").toLowerCase().includes("flutter"),
  },
  {
    id: "angular-typescript",
    label: "Angular + TypeScript",
    matches: (repo) =>
      repo.language?.toLowerCase() === "typescript" &&
      (repo.description ?? "").toLowerCase().includes("angular"),
  },
  {
    id: "react-typescript",
    label: "React + TypeScript",
    matches: (repo) =>
      repo.language?.toLowerCase() === "typescript" &&
      (repo.description ?? "").toLowerCase().includes("react"),
  },
  {
    id: "python",
    label: "Python",
    matches: (repo) => repo.language?.toLowerCase() === "python",
  },
];

export function buildPortfolioStacks(
  repos: readonly Pick<
    GitHubRepository,
    "name" | "language" | "description"
  >[],
): PortfolioStack[] {
  return stackDefinitions.map(({ id, label, matches }) => ({
    id,
    label,
    projectNames: repos.filter(matches).map(({ name }) => name),
  }));
}
