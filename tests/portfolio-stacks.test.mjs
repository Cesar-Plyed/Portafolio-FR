import assert from "node:assert/strict";
import test from "node:test";

import { buildPortfolioStacks } from "../src/shared/portfolioStacks.ts";

test("maps the approved stack labels to matching repositories", () => {
  const stacks = buildPortfolioStacks([
    {
      name: "Role-Based-Dashboard",
      language: "TypeScript",
      description: "An Angular dashboard with a Spring Boot backend",
    },
    {
      name: "XDJA",
      language: "TypeScript",
      description: "A React and TypeScript application",
    },
    {
      name: "bank_api",
      language: "Java",
      description: "A MICRONAUT API",
    },
    {
      name: "MusPlay_public",
      language: "Dart",
      description: "A Flutter music player",
    },
    {
      name: "unknown-project",
      language: "Unknown",
      description: null,
    },
  ]);

  assert.deepEqual(
    stacks.map(({ label }) => label),
    [
      "Kotlin",
      "Java",
      "Spring Boot",
      "Micronaut",
      "Angular + TypeScript",
      "React + TypeScript",
      "Python",
    ],
  );
  assert.deepEqual(stacks[0].projectNames, []);
  assert.deepEqual(stacks[1].projectNames, ["bank_api"]);
  assert.deepEqual(stacks[2].projectNames, ["Role-Based-Dashboard"]);
  assert.deepEqual(stacks[3].projectNames, ["bank_api"]);
  assert.deepEqual(stacks[4].projectNames, ["Role-Based-Dashboard"]);
  assert.deepEqual(stacks[5].projectNames, ["XDJA"]);
  assert.deepEqual(stacks[6].projectNames, []);
});

test("adds the stacks declared in the CV", () => {
  const stacks = buildPortfolioStacks(
    [{ name: "Role-Based-Dashboard", language: "TypeScript", description: null }],
    { "role-based-dashboard": ["spring-boot"] },
  );

  assert.deepEqual(
    stacks.filter((s) => s.projectNames.length).map((s) => s.id),
    ["spring-boot"],
  );
});
