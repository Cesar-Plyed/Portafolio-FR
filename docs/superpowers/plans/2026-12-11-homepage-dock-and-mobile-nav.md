# Homepage Dock and Mobile Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the approved count-bearing Deployments and Contact quick actions, improve modal scrolling, and make the animated hamburger mobile-only.

**Architecture:** Pass the homepage build-time deployment count through `MainLayout` into `QuickInfoDock`, then synchronize it with a custom event from `DeploymentsList` when client data changes. Reuse the existing section-scroll helper, modal focus behavior, i18n, blueprint tokens, and lucide icons.

**Tech Stack:** Astro 5, React 19, TypeScript, Tailwind CSS 4, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-11-homepage-dock-and-mobile-nav-design.md` (within the existing blueprint design: `docs/superpowers/specs/2026-12-11-blueprint-home-design.md`)

## Global Constraints

- No new dependencies or package installation.
- Preserve bilingual content, keyboard focus behavior, and reduced-motion behavior.
- Do not fabricate deployment counts or duplicate the deployments list.
- Keep the current blueprint palette, page sections, and GitHub service error handling.

## Review Focus

- An empty build-time list followed by a client fallback must update the visible count; verify the badge changes after `deployments-count-updated`.
- On non-home routes without a deployment count, the dock must not show a misleading Deployments shortcut; verify Contact remains available.
- At mobile widths the hamburger is visible and operable; at desktop widths it is hidden while desktop section links remain.
- Long modal content must scroll without hiding the modal header or breaking keyboard focus/escape-close; verify with keyboard and a narrow viewport.
- With reduced motion enabled, the menu icon and section scrolling must avoid non-essential animation.

---

### Task 1: Updating the quick-access dock and modal

**Files:**
- Modify: `src/components/cells/QuickInfoDock.tsx`
- Modify: `src/components/cells/DeploymentsList.tsx`
- Modify: `src/layouts/main-layout.astro`
- Modify: `src/pages/[lang]/index.astro`
- Create: `src/shared/deploymentCount.ts`
- Test: `tests/deployment-count.test.mjs`

**Interfaces:**
- `MainLayout` accepts an optional numeric `deploymentCount` and passes it to `QuickInfoDock`.
- Homepage supplies `deployments.length`; other pages omit the prop.
- `DeploymentsList` dispatches `deployments-count-updated` with the current deployment count whenever its list changes.
- `QuickInfoDock` listens for that numeric event, shows the Deployments action only when a count is supplied, and uses `scrollToSectionId("deployments")`.

- [ ] **Step 1: Implement the count-bearing Deployments action and keep Contact as the only modal action.** Remove the About dock action/modal tab; retain the About section in the page. Display the actual count with the localized Deployments label and ensure the visible label is included in its accessible name.
- [ ] **Step 2: Wire count data and updates.** Pass the homepage build count through `MainLayout`; synchronize fallback and `repos-updated` list changes through the specified custom event. Ensure routes without a count show no Deployments shortcut.
- [ ] **Step 3: Make the modal header sticky and its body independently scrollable.** Preserve existing dialog focus trap, Escape handling, and body scroll restoration.
- [ ] **Step 4: Verify the task.** Run `node --experimental-strip-types --test tests/deployment-count.test.mjs` and `npx tsc --noEmit`; manually check initial count, count update after fallback, no deployment shortcut on a route without count, and Contact dialog keyboard behavior.

### Task 2: Making the hamburger mobile-only and animated

**Files:**
- Modify: `src/components/organisms/NavBar.tsx`
- Modify: `src/components/atoms/buttons/HamburgerButton.tsx`

**Interfaces:**
- Keep the existing `sidebar-toggle` event contract and `lang` accessible labels.
- Use the existing lucide-react dependency for the animated Menu/X icon state.

- [ ] **Step 1: Add a responsive visibility check.** Show the hamburger below the existing `md` desktop-navigation breakpoint and hide it at `md` and above; retain desktop section links.
- [ ] **Step 2: Replace the custom bars with animated Menu/X icons.** Keep `aria-expanded`, `aria-controls`, and localized accessible names synchronized with sidebar state; use transitions already available and honor reduced motion.
- [ ] **Step 3: Verify the task.** Run `npx tsc --noEmit`; check the menu opens and closes by a second hamburger click and Escape at 390px, is absent at desktop width, and remains static with reduced motion enabled.

### Task 3: Polishing and validating the homepage presentation

**Files:**
- Modify: `src/pages/[lang]/index.astro`
- Modify: `src/components/cells/ContactSection.astro`
- Modify: `src/components/cells/DeploymentsList.tsx`
- Modify: `src/components/cells/QuickInfoDock.tsx`

**Interfaces:**
- Use existing blueprint tokens and locale keys; do not add visible copy unless it is added to both locale JSON files.

- [ ] **Step 1: Refine sheet spacing and visual hierarchy.** Keep section order and sheet numbering; tune section rhythm and the contact/deployment item surfaces to feel consistent with the existing blueprint style. Keep the two quick actions in one compact horizontal row and reserve bottom padding after the last sheet.
- [ ] **Step 2: Verify responsive and locale output.** Run `npm run check:i18n` and `ASTRO_TELEMETRY_DISABLED=1 npm run build`; inspect both homepage locales at mobile and desktop widths in light and dark themes.

## Execution Handoff

The repository has no existing test files or test runner. Use focused tests with Node's built-in test runner, TypeScript, i18n, production-build, and browser smoke checks rather than adding test dependencies.
