# Portfolio Stack Flow and Presentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the hero diagram into a randomized, GitHub-backed stack-to-project flow and polish project cards and navbar framing.

**Architecture:** Build a pure TypeScript stack-to-repository mapper from the existing static homepage repository data. Keep the hero illustration in its Astro SVG, add a small client script for the random loop, and make the card tooltip and navbar changes in their existing components.

**Tech Stack:** Astro 5, React 19, TypeScript, Tailwind CSS 4, Node's built-in `node:test`, integrated browser checks.

**Spec:** [2026-12-11-portfolio-stack-flow-and-polish-design.md](../specs/2026-12-11-portfolio-stack-flow-and-polish-design.md)

## Global Constraints

- Use only Kotlin, Java, Spring Boot, Micronaut, Flutter, Angular + TypeScript, React + TypeScript, and Python in the hero stack.
- Derive project names from the existing GitHub repository names, primary languages, and descriptions; do not invent projects.
- Respect `prefers-reduced-motion`; the reduced-motion view must remain informative without animation.
- Add no dependencies or remote visual assets.
- Keep the navbar backdrop full-width and its inner bar aligned to `max-w-5xl`; round project cards, not blueprint sheet sections.
- Preserve the mobile sidebar, navbar destinations, and existing theme toggle.

## Review Focus

- A repository with a missing language or description must not crash stack matching or create a fabricated project; cover with a helper test.
- Framework matching must be case-insensitive and must allow Java/TypeScript framework projects to appear under both their language and framework; cover with helper tests.
- Empty stack matches must remain empty in the mapper and must not be randomly selected; cover with a mapper test and browser verification.
- Reduced-motion users must see the stack/project information without a repeating animation; verify with browser emulation.
- Duplicate project cards must not create duplicate tooltip IDs; verify the rendered IDs and keyboard focus behavior.
- Narrow viewports must not clip the navbar contents or language tooltip; verify at desktop and mobile widths.

---

### Task 1: Map approved stacks to GitHub projects

**Files:**
- Create: `src/shared/portfolioStacks.ts`
- Create: `tests/portfolio-stacks.test.mjs`

**Interfaces:**
- Produces `PortfolioStack = { id: string; label: string; projectNames: string[] }`.
- Produces `buildPortfolioStacks(repos: readonly Pick<GitHubRepository, "name" | "language" | "description">[]): PortfolioStack[]`.
- Return labels in this order: Kotlin, Java, Spring Boot, Micronaut, Flutter, Angular + TypeScript, React + TypeScript, Python.
- Match language entries by `repo.language`; match framework entries by case-insensitive repository descriptions. Keep empty project-name arrays so the consumer can skip unavailable stacks.

- [ ] **Step 1: Write a failing mapper test** covering the exact eight labels, matching real repo names, framework and language overlap, and null descriptions/unknown languages.
- [ ] **Step 2: Run the test to confirm it fails because `buildPortfolioStacks` is missing.**

  Run: `node --test tests/portfolio-stacks.test.mjs`

- [ ] **Step 3: Implement `buildPortfolioStacks` in `src/shared/portfolioStacks.ts` using the input repository fields only.**
- [ ] **Step 4: Run `node --test tests/portfolio-stacks.test.mjs`; expect all assertions to pass.**

### Task 2: Animate the hero's editor-to-stack flow

**Files:**
- Modify: `src/pages/[lang]/index.astro`
- Modify: `src/components/cells/BlueprintHero.astro`

**Interfaces:**
- Consume `buildPortfolioStacks` from Task 1.
- Pass `stacks: PortfolioStack[]` to `BlueprintHero`.
- The hero script selects only stack entries with at least one project name, randomly once per loop, then displays that stack's actual repository names.

- [ ] **Step 1: Write a failing browser assertion** for the approved stack labels and matching project names in the current static diagram.
- [ ] **Step 2: Run the browser assertion and confirm it fails on the current PHP/C#/JavaScript/Laravel map.**
- [ ] **Step 3: Replace the old map with a responsive inline SVG editor, stack, and project layout; wire the client loop to the stack data and keep the static reduced-motion view informative.**
- [ ] **Step 4: Run the mapper test and browser checks at desktop/mobile sizes; verify the selected stack is allowed, its displayed names belong to it, and no empty stack is selected.**
- [ ] **Step 5: Emulate reduced motion and verify the full static stack/project map appears without a repeating loop.**

### Task 3: Round project cards and add accessible language tooltips

**Files:**
- Modify: `src/components/atoms/cards/ProjectCard.tsx`

**Interfaces:**
- Preserve the existing `ProjectCardProps` and repository link behavior.
- Use a unique React `useId()` value for each tooltip relationship.

- [ ] **Step 1: Write a failing browser check** requiring each language icon to expose its language name in a visible tooltip on hover and keyboard focus.
- [ ] **Step 2: Confirm the check fails because the current title-only icon is not keyboard-focusable and has no accessible custom tooltip.**
- [ ] **Step 3: Make the language badge focusable with an accessible name and `aria-describedby`; show its `role="tooltip"` content on hover/focus, and add `rounded-lg` to the project-card surface.**
- [ ] **Step 4: Verify pointer and keyboard tooltip behavior, unique IDs for repeated cards, card link targets, and tooltip visibility at mobile width in the browser.**

### Task 4: Align and round the navbar content bar

**Files:**
- Modify: `src/components/organisms/NavBar.tsx`

**Interfaces:**
- Keep the viewport-wide fixed backdrop and existing nav controls.
- Constrain the inner navbar bar to `max-w-5xl` and give it a rounded border.

- [ ] **Step 1: Write a failing browser check** for a full-width backdrop, an inner bar no wider than the page content, and rounded corners.
- [ ] **Step 2: Confirm the check fails against the current `max-w-screen-2xl` inner container.**
- [ ] **Step 3: Apply the page-width inner bar and rounded border without changing fixed positioning, theme control, or mobile hamburger behavior.**
- [ ] **Step 4: Verify desktop and mobile navbar bounds, visible controls, and absence of horizontal overflow.**

### Task 5: Update project memory and run final verification

**Files:**
- Modify: `MEMORY.md`

- [ ] **Step 1: Record the stack-flow, matching, tooltip, card-radius, and navbar decisions in `MEMORY.md`.**
- [ ] **Step 2: Run `node --test tests/*.test.mjs`; expect all tests to pass.**
- [ ] **Step 3: Run `npx tsc --noEmit`; expect no type errors.**
- [ ] **Step 4: Run `npm run build`; expect the i18n check and all static routes to build.**
- [ ] **Step 5: Recheck the browser at desktop/mobile widths, both color themes, and reduced motion.**
