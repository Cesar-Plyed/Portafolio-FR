# Design — Blueprint home (Portafolio-FR)

## Intent

The home page currently reads as a developer-portfolio starter: text hero, three identical stat cards, rounded cards, and a fade-in on every section. The owner's actual claim is a Mexican full-stack developer working on microservices and RBAC. The redesign makes the first screen an authored engineering drawing — a *cartela de plano* — so the site has a memorable identity that does not collapse when the GitHub API is unavailable.

## Goals

- Replace the placeholder hero with a self-contained SVG system map (`responsable` title block) that works with zero repository data.
- Make the type system (Space Grotesk / Inter / JetBrains Mono) read as a coherent technical drawing language, with mono used for annotations and data readouts only.
- Give sections a drawing-sheet structure (sheet number + hairline rule) instead of a stack of generic cards.
- Keep bilingual SSR, dark mode, keyboard focus, reduced motion and the existing legal/SEO infrastructure intact.
- Fold in the accessibility and correctness fixes found in the three pre-work audits.

## Non-goals

- No new npm dependencies, no new fonts, no external runtime calls, no cloud design CLI.
- No rewrite of Astro routing, i18n file structure, or the GitHub service API.
- Not a full-site redesign: about/contact/repo/legal pages keep their structure; only shared tokens, nav and home change.

## Anti-goals

- A terminal/"hacker" hero, a cream-serif palette, acid-green-on-black, or a SaaS card kit.
- A decorative pattern that competes with the content.
- Fabricated metrics when GitHub data is unavailable.

## Constraints

- Astro 5 SSG + React 19 islands hydrated with `client:load` / `client:visible`; Tailwind CSS 4 config-less, tokens in `src/styles/global.css` via `@theme inline`.
- Existing `--color-neutral-*` aliases must remain so unmigrated components do not break.
- Page language comes from `Astro.params.lang` / an explicit `lang` prop — never from browser detection during SSR.
- Every new visible string goes into both locale JSONs; `npm run check:i18n` enforces parity.
- New GitHub API error objects must still be checked with `instanceof Error`.

## Approaches considered

1. **Cartela de plano (chosen).** Authored SVG map of the stack with a title block naming the owner. Distinctive, tied to the owner's real work, independent of GitHub, reuses the existing fonts. Cost: the diagram must be hand-built and kept readable on mobile.
2. **Consola de despliegue.** `whoami` / `ls` terminal hero with a live status line. Expressive but a familiar trope and dark-first, close to a default the design skill flags as generic.
3. **Tapiz geométrico.** Contemporary Mexican textile pattern behind an oversized name. Strong identity, but risks overpowering content and reading as decoration.

Approach 1 was picked by the owner after the three options were shown with their tradeoffs.

## Design

### Palette (drawing ink / drafting paper / cobalt)

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| paper | `#E8EDF2` | `#0B1F33` | canvas |
| sheet | `#FDFDFE` | `#102A43` | title block / raised surface |
| ink | `#0B1F33` | `#E8EDF2` | primary text and lines |
| line | `#B8C6D6` | `#163A5F` | grid, rules, borders |
| cobalt | `#2F6FED` | `#6D9EFF` | active node, links, focus |
| alert | `#D64545` | `#FF7A7A` | warnings / status |
| muted | `#5F6B7F` | `#9FB2C4` | annotations |

Old `--color-*` aliases remain as aliases to the new values where they are still used.

### Type

- Space Grotesk — name, section titles, sheet numbers.
- JetBrains Mono — annotations, node labels, stat readouts, title-block fields.
- Inter — prose only, line length < 80 characters.

No all-caps eyebrows, no single-word accent in headings, no arrow suffix on links, no per-section entrance animation.

### Owner decisions (2026-12-11)

- **Real GitHub stats stay**, restyled as mono readouts inside the title block. `contributions` is omitted entirely when the build has no token — never fabricated. No data fetching is removed.
- **The title block is fully bilingual**: `Responsable / Lámina 01` on es-MX, `Responsible / Sheet 01` on en-GB. All new visible strings go through both locale JSONs.

### Builder calls accepted from the reviewer

- Hero is an unnumbered cover; Lámina 01 = Perfil/About, Lámina 02 = Proyectos (Favorites + All Repos on one sheet), Lámina 03 = Deployments panel.
- SVG is a decorative `figure` with `role="img"` plus a localized `aria-label`/caption; nodes are not clickable.
- Title-block value: real name from the footer (`Cesar Castañeda López`) and role `Full-stack developer · microservices & RBAC`, localized.
- Grid and registration marks are CSS utilities in `global.css`.
- Deployments live pulse becomes static to honor the single page-load motion rule.

### Layout

Desktop hero: a 2-column asymmetric sheet — headline + short brief on the left (≈40%), SVG drawing on the right (≈60%). Mobile: text first, drawing below, title block collapses to two rows. The sheet sits on a faint 24px grid with a 1px border; corner registration marks in mono.

Sections use a sheet header: `Lámina 01 / Perfil`, `Lámina 02 / Proyectos`, etc., followed by a single hairline rule. Project tiles become square-cornered 1px-border panels with no shadow and no lift on hover; the hover state changes border and background only.

### Motion

One orchestrated page-load moment only: the SVG link paths draw in via `stroke-dashoffset`, the nodes fade in after the lines. All other transitions are short state changes that answer a user action. `prefers-reduced-motion` keeps everything static and visible.

### Fixed defects folded into the work

- `ProjectCard`: replace the button-wrapping-`<h3>` with a real `<h3><a>` and use the passed `lang` for the detail URL (heading hierarchy, keyboard/JS-off, ES URLs).
- `NavBar`: keep the nav visible while it contains focus; localize its accessible name.
- Locale-aware accessible names for skip link, nav and GitHub links (`lang` attribute where English text is unavoidable).
- Search/filter result count announced via `role="status"`, localized.
- `?lang=` validated against the known languages before restoring; URL write effect must not churn on mount.
- Remove the client-side `VITE_GITHUB_TOKEN` fallback so a token can never ship in browser JS.
- Stable month abbreviations for the heatmap to avoid SSR/browser ICU drift; count only contribution-type events in the tokenless fallback.
- One shared build-time data read for deployments so the two locales do not each re-fetch every status.

## Left to the builder

- Exact SVG node graph and copy; keep it truthful to the existing stack and skills.
- How to expose the sheet grid and registration marks as CSS utilities vs. inline styles.
- Whether to migrate remaining `--color-neutral-*` usages now or leave aliases in place.
- Verification commands and screenshots: `npx tsc --noEmit`, `npm run check:i18n`, `npm run build`, headless screenshots of EN/ES home in light and dark.
