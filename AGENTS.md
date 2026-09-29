### `AGENTS.md`

```markdown
# AGENTS.md

## Commands

```bash
npm install        # install dependencies (REQUIRES EXPLICIT APPROVAL)
npm run dev        # dev server at http://localhost:3000
npm run build      # production build to dist/
npm run preview    # preview production build

```

No test, lint, or typecheck scripts exist. TypeScript checking is available via `npx tsc --noEmit`.

## Architecture

* **Astro 5 + React 19** — Astro handles routing and SSG; React components are islands hydrated with `client:load`.
* **Tailwind CSS 4** — config-less; theme tokens defined in `src/styles/global.css` via `@theme inline`. Dark mode is class-based (`dark` on `<html>`).
* **i18n** — two locales: `en-GB` and `es-MX`. Translations in `src/locales/*.json`. Pages live under `src/pages/[lang]/`. The root `src/pages/index.astro` redirects client-side based on `navigator.language`.
* **GitHub API** — `src/services/githubService.ts` fetches repos and deployment statuses. Token via `GITHUB_TOKEN` env var (server) or `VITE_GITHUB_TOKEN` (client). Returns `Error` objects rather than throwing.

## Path Aliases

Defined in `tsconfig.json`, resolved by `vite-tsconfig-paths`:

| Alias | Path |
| --- | --- |
| `@components/*` | `src/components/*` |
| `@layouts/*` | `src/layouts/*` |
| `@typings/*` | `src/types/*` |
| `@service/*` | `src/services/*` |
| `@shared/*` | `src/shared/*` |

## Cross-Component Communication

Components communicate via DOM custom events (no state management library):

* **`repos-updated`** — currently has no dispatcher (the old `UpdateRepositoryes` button was removed); `ListProjectsClient` and `FavoriteProjects` still listen for it, so re-dispatching the event from anywhere refreshes their repo lists.
* **`sidebar-toggle`** — dispatched by `HamburgerButton`; listened to by `Sidebar` to open/close.

## Hardcoded Values

* GitHub username `"Cesar-Plyed"` is hardcoded in `src/pages/[lang]/index.astro`, `src/pages/[lang]/[repo]/index.astro`, and `src/pages/sitemap.xml.ts`.
* Favorite project names are hardcoded in `src/pages/[lang]/index.astro` (`favoriteNames` prop).

## Known Quirks

* Astro i18n config (`astro.config.mjs`) declares locales `["en", "es"]`, but actual page routes use `"en-GB"` and `"es-MX"`. The i18n routing config is effectively unused; routing is handled manually via `[lang]` dynamic segments.
* `src/shared/languageDetector.ts` is loaded as a raw `<script>` in `main-layout.astro` (not bundled), so it runs before hydration.
* Repo detail pages (`[repo]/index.astro`) call `getStaticPaths` which fetches from GitHub at build time — new repos require a rebuild.

## Constraints & Guardrails

### 1. Memory & Context

* **Read First:** Before starting any task or writing code, read `MEMORY.md` to check historical decisions, known gotchas, and architectural context.
* **Update After:** After completing any task, update `MEMORY.md` with a brief summary of what was implemented and **why** it was necessary (especially for workarounds, state patterns, or custom event logic).

### 2. Dependencies & Package Management

* **Ask Before Install:** Do **not** run `npm install` for new libraries or packages without explicit user approval. Always try to use existing dependencies or vanilla browser APIs first.

### 3. File System Boundaries

* **Workspace Freedom:** You have full autonomy to create, edit, modify, or delete files and directories *within* the project root.
* **Strict Perimeter:** Any operations, file access, or commands that reach *outside* the project root directory require explicit user approval.

```