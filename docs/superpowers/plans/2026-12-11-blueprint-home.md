# Blueprint Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic home hero with a bilingual engineering-drawing cartela that carries real GitHub stats, restyle sections as drawing sheets, and fold in the a11y/correctness defects found in the pre-work audits.

**Architecture:** Tokens and CSS utilities in `global.css` define the drawing-sheet language. A new Astro component `BlueprintHero.astro` owns the inline SVG, the localized title block and the existing `GithubStats` React island (new `variant="readout"`). Home pages compose it; shared components (cards, nav, stats, search, heatmap) are migrated to the new tokens and fixed in place. No new dependencies, no new fonts, no routing changes.

**Tech Stack:** Astro 5 SSG, React 19 islands, Tailwind CSS 4 config-less (`@theme inline`), TypeScript, two locale JSONs, Playwright-cached Chromium for screenshots.

**Spec:** `docs/superpowers/specs/2026-12-11-blueprint-home-design.md`

## Global Constraints

- No new npm dependencies and no new fonts.
- Palette values exactly: light `#E8EDF2 / #FDFDFE / #0B1F33 / #B8C6D6 / #2F6FED / #D64545 / #5F6B7F`; dark `#0B1F33 / #102A43 / #E8EDF2 / #163A5F / #6D9EFF / #FF7A7A / #9FB2C4`.
- Keep every `--color-neutral-*` alias in `src/styles/global.css`.
- Every new visible string in both `src/locales/en-GB.json` and `src/locales/es-MX.json`; `npm run check:i18n` must pass (key parity, no empty values).
- Page language comes from `Astro.params.lang` / an explicit `lang` prop, never browser detection during SSR.
- `githubService.ts` keeps returning `Error` objects; call sites must use `instanceof Error`.
- Real stats only: omit `contributions` when the build has no token; never fabricate a number.
- `prefers-reduced-motion` keeps all content visible and static.
- No `npm install` without explicit user approval; no commits or pushes without explicit approval.

## Review Focus

- Tokenless build: hero still renders with a complete drawing and no invented contribution number → Task 3 step 4 greps built HTML for the cartela with no `Contributions` readout.
- Stale/shared `?lang=Python` link: must not wipe out every repo → Task 7 test step restores an unknown value and asserts `all`.
- Spanish page with an English browser: all new accessible names must be Spanish and SSR-correct → Task 6 verification greps `/es-MX/` built HTML for Spanish `aria-label`s.
- JavaScript disabled / screen-reader heading navigation: project names must be real `<h3><a href>` links → Task 5 verification greps built HTML for `<h3><a` and absence of `<button><h3`.
- Client bundle token leak: no `VITE_GITHUB_TOKEN`/`import.meta.env.GITHUB_TOKEN` reference may survive in `dist` JS → Task 8 verification greps `dist/_astro/*.js`.

There is no test runner in this repo; verification uses `npx tsc --noEmit`, `npm run check:i18n`, `npm run build`, greps on `dist/`, and headless screenshots. This is deliberate — no fake unit tests will be added.

---

### Task 1: Drawing-sheet tokens and CSS utilities

**Files:**
- Modify: `src/styles/global.css`

**Interfaces:**
- Produces: `--color-paper/-sheet/-ink/-line/-cobalt/-alert/-muted` plus dark variants; `@utility blueprint-grid`, `@utility sheet-rule`, `@utility reg-mark`.

- [ ] **Step 1: Replace the palette block while keeping aliases**

Edit the `@theme inline` color block: introduce the seven drawing tokens and their dark counterparts; point the existing semantic tokens (`--color-bg`, `--color-border`, `--color-text-*`, `--color-primary`, `--color-accent`, `--color-dark-*`) at the new values; keep every `--color-neutral-*` line unchanged as an alias.

- [ ] **Step 2: Add the three drawing utilities**

`@utility blueprint-grid` = 24px repeating linear-gradient using `--color-line` at low alpha; `@utility sheet-rule` = 1px solid `--color-line`; `@utility reg-mark` = absolutely positioned 9px corner marks via `::before/::after`. Do not add shadows or radii to these utilities.

- [ ] **Step 3: Verify**

Run `npx tsc --noEmit && npm run build`. Expect success; grep `dist/_astro/*.css` for `#E8EDF2` and `blueprint-grid` compiled rules.

---

### Task 2: Localized copy for the sheet

**Files:**
- Modify: `src/locales/en-GB.json`, `src/locales/es-MX.json`

**Interfaces:**
- Produces: keys `home.hero.*` (`role`, `responsible`, `sheet`, `scale`, `revision`, `node.*`, `legend`), `home.sheet.01`/`02`/`03`, `nav.skip`, `nav.main`, `repo.openAria`, `search.status`, `deploy.noSite`, `deploy.state.*`, `heatmap.month.*` (12 fixed abbreviations per locale).

- [ ] **Step 1: Add the keys to both files with exact parity**

EN uses `Responsible`, `Sheet`, `Profile`, `Projects`, `Deployments`; ES uses `Responsable`, `Lámina`, `Perfil`, `Proyectos`, `Despliegues`. `home.hero.role` = `Full-stack developer · Microservices & RBAC` / `Desarrollador full-stack · Microservicios y RBAC`. `search.status` uses a `{n}` placeholder. Keep the existing flat dotted-key convention and alphabetical/grouped order.

- [ ] **Step 2: Verify the gate**

Run `npm run check:i18n`. Expect equal key counts, no empty values, and only the known warnings for keys not yet referenced (Tasks 3–8 will consume them).

---

### Task 3: Blueprint hero with real stats in the title block

**Files:**
- Create: `src/components/cells/BlueprintHero.astro`
- Modify: `src/components/cells/GithubStats.tsx`

**Interfaces:**
- Consumes: Task 1 tokens/utilities, Task 2 `home.hero.*` keys, existing `stats.*` keys.
- Produces: `<BlueprintHero lang subtitle description totalRepos totalStars contributions />`; `GithubStats` gains optional `variant?: "cards" | "readout"` (default `"cards"`).

- [ ] **Step 1: Add the `variant` prop to `GithubStats`**

Keep the existing count-up hook and `lang` behavior. For `"readout"`, render one borderless inline row of mono `<span>` values with hairline separators: value in `font-mono tabular-nums`, label in `text-xs`, no icons, no hover transform, no `rounded-*` and no shadow. `"cards"` keeps today's markup for other consumers.

- [ ] **Step 2: Build the hero component**

`BlueprintHero.astro` renders a `<figure>` with `role="img"` and localized caption, containing: (a) a two-column cover — headline/subtitle and description on the left, inline SVG on the right; (b) an SVG system map with nodes for Java, PHP, C#, JavaScript, React, Angular, Laravel, Microservices, RBAC and labeled links, using `--color-line` for the grid and `--color-cobalt` for active links; (c) a corner *cartela* with `Responsable / Responsible`, name `Cesar Castañeda López`, role, scale `1:1`, revision `2026`; (d) the `GithubStats` island with `variant="readout"` inside the cartela. Give the SVG a `viewBox` and `preserveAspectRatio` so mobile stacks it below the text. Pass `contributions={null}` through untouched when absent.

- [ ] **Step 3: Add the single load motion**

Animate only the SVG link paths with `stroke-dasharray/stroke-dashoffset` in a CSS `@keyframes draw` (≈900ms, ease-out); nodes fade after the lines. Wrap in `@media (prefers-reduced-motion: no-preference)`; the static state must be fully visible without animation.

- [ ] **Step 4: Verify**

Run `npx tsc --noEmit && npm run build`; grep built EN/ES HTML for `Responsable`/`Responsible`, `role="img"`, and the real name. With no `GITHUB_TOKEN`, confirm no `Contributions` readout appears (stats are 0 only because the API is unavailable — no fabricated value).

---

### Task 4: Home page as a set of drawing sheets

**Files:**
- Modify: `src/pages/[lang]/index.astro`

**Interfaces:**
- Consumes: Task 3 `<BlueprintHero>`, Task 2 `home.sheet.*` keys.

- [ ] **Step 1: Replace the hero block**

Swap the current `<section>` hero (Title + Paragraph + `GithubStats`) for `<BlueprintHero lang={lang} subtitle={subtitle} description={description} totalRepos={...} totalStars={...} contributions={totalContributions} />`. Keep the existing GitHub fetches and the `instanceof Error` checks unchanged.

- [ ] **Step 2: Give each section a sheet header**

Wrap About in `Lámina 01 / Sheet 01`, Favorites + All Repos under `Lámina 02 / Sheet 02`, and the deployments panel under `Lámina 03 / Sheet 03`. Use `sheet-rule` hairlines and mono numbering; remove `animate-entrance` and `--i` from these sections. Keep `id="repositories"` intact for deep links.

- [ ] **Step 3: Verify**

Run `npm run build`; grep built HTML: no `animate-entrance` on home sections, both locales have their sheet labels, and `/en-GB/#repositories` deep link still present.

---

### Task 5: Project tiles — drawing panels and valid heading links

**Files:**
- Modify: `src/components/atoms/cards/ProjectCard.tsx`

**Interfaces:**
- Consumes: Task 1 tokens, Task 2 `repo.openAria` key, existing `lang` prop.

- [ ] **Step 1: Fix semantics first**

Remove the `SecondaryButton` wrapper and the `detectLanguage` import. Render `<h3><a href={`/${lang}/${repo.name}`} …>{repo.name}</a></h3>` with existing focus-ring classes. Replace the hardcoded GitHub `aria-label` with `i18n["repo.openAria"].replace("{name}", repo.name)`. Mark the star icon `aria-hidden="true"`.

- [ ] **Step 2: Restyle as a drawing panel**

On the `<article>`: remove `rounded-xl`, `hover:-translate-y-1`, `hover:shadow-lg` and `animate-entrance`; use 1px `--color-line` border, no shadow, square corners, and a hover state that changes only border color and background. Keep `min-h-56`, truncation, local inline language SVG and the existing footer rule.

- [ ] **Step 3: Verify**

Run `npx tsc --noEmit && npm run build`; grep built HTML for `<h3><a` and confirm no `<button><h3` remains. Screenshot home light/dark to confirm no lifted/shadowed cards.

---

### Task 6: Nav identity and localized accessible names

**Files:**
- Modify: `src/components/organisms/NavBar.tsx`, `src/layouts/main-layout.astro`

**Interfaces:**
- Consumes: Task 1 tokens, Task 2 `nav.skip` / `nav.main` keys.

- [ ] **Step 1: Localize and harden the nav**

Use `i18n["nav.main"]` for `aria-label`. Keep the wordmark link and `title`, but render a small mono monogram tile before it. Add `onFocusCapture={() => setIsVisible(true)}` and suppress the scroll-down hide while focus is inside the nav.

- [ ] **Step 2: Localize the skip link**

Replace the literal "Skip to main content" with `i18n["nav.skip"]`, keeping every focus utility class unchanged.

- [ ] **Step 3: Verify**

Run `npm run build`; grep `/es-MX/` built HTML for the Spanish skip text and `aria-label="Principal"` (or the exact chosen value), and confirm the nav markup still has `aria-controls`/`id` pairing.

---

### Task 7: Search feedback and validated URL filters

**Files:**
- Modify: `src/components/cells/ListProjectsClient.tsx`, `src/components/cells/DeploymentsList.tsx`

**Interfaces:**
- Consumes: Task 2 `search.status`, `deploy.noSite`, `deploy.state.*` keys.

- [ ] **Step 1: Validate `?lang=` on restore**

In the mount effect, only call `setLanguage(value)` when `value === "all"` or `languages.includes(value)`; otherwise leave `"all"`. Add `const [filtersRestored, setFiltersRestored] = useState(false)` and set it true at the end of the mount effect; gate the write effect with `if (!filtersRestored) return` and add it to that effect's dependency array, so the initial render does not delete then re-add the param.

- [ ] **Step 2: Announce result changes**

Add `<p role="status" className="sr-only">{i18n["search.status"].replace("{n}", String(filtered.length))}</p>` immediately before the grid or empty state.

- [ ] **Step 3: Localize deployment states and the missing-link cue**

Replace the bare `—` with a localized `sr-only` `deploy.noSite` message; map raw `state` strings through `deploy.state.*` with a raw-string fallback. Remove the live pulse animation on the collapsed pill (static dot instead).

- [ ] **Step 4: Verify**

Run `npx tsc --noEmit && npm run check:i18n && npm run build`; grep built JS for `role="status"` and for `set("q"` (must be absent).

---

### Task 8: Token safety, stable labels and honest contribution fallback

**Files:**
- Modify: `src/services/githubService.ts`, `src/components/cells/ContributionHeatmap.tsx`, `src/pages/[lang]/index.astro`, `src/pages/[lang]/[repo]/index.astro`

**Interfaces:**
- Consumes: Task 2 `heatmap.month.*` keys.

- [ ] **Step 1: Remove the client token fallback**

In `makeGitHubHeaders()` and `hasGitHubToken()`, delete all `import.meta.env` branches; use only `process.env.GITHUB_TOKEN`. Server/build callers keep the token; client fallbacks stay unauthenticated (build-time `initialHtml`/`initialDays` already cover the authenticated case).

- [ ] **Step 2: Stable month labels**

Replace `toLocaleString("short")` with fixed abbreviations from `heatmap.month.*` indexed by the UTC month number; keep the ≥2-column collision rule.

- [ ] **Step 3: Honest tokenless activity**

Filter `fetchRecentEvents()` to Push/PullRequest/Issues/IssueComment events before counting; other event types are not contributions.

- [ ] **Step 4: Avoid build-time call amplification**

Gate deployment-status lookups in home and repo pages with `hasGitHubToken()`: without a token, skip them entirely and use an empty deployments list, instead of issuing ~160 calls that all fail. Keep the `instanceof Error` checks and the `repo.homepage`-first URL resolution unchanged.

- [ ] **Step 5: Verify**

Run `npx tsc --noEmit && npm run check:i18n && npm run build`; grep `dist/_astro/*.js` for `VITE_GITHUB_TOKEN` and `import.meta.env.GITHUB_TOKEN` (both absent), and grep built HTML for `animate-pulse-soft` on the deployments pill (absent).

---

### Task 9: Final visual and regression verification

**Files:** none (verification only)

- [ ] **Step 1: Commands**

Run `npm run check:i18n && npx tsc --noEmit && npm run build`. Expect zero errors and the same page count as before (49+ depending on GitHub rate limit).

- [ ] **Step 2: Screenshots**

With `npm run preview`, capture headless-Chromium screenshots of `/en-GB/` and `/es-MX/` in light and dark, plus one repo page and the about page, into `/tmp/opencode/blueprint-qa/`. Review them for: readable SVG on mobile, cartela not clipped, no shadow cards, correct sheet order, no missing text.

- [ ] **Step 3: Record**

Append a dated entry to `MEMORY.md` with files changed, why, and the verification output; record any deviation in `NOTES.md`.
