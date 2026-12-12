# Portfolio Stack Flow and Presentation Design

## Intent

Make the hero diagram tell a short, recognizable story about the developer's
real GitHub work: code leaves an editor, reaches a stack, and reveals matching
project names. Tighten project-card discovery and align the navbar with the
page's existing content width.

## Goals

- Replace the current generic SVG technology map with a responsive,
  VS Code-inspired editor-to-stack flow.
- Use only Kotlin, Java, Spring Boot, Micronaut, Flutter, Angular + TypeScript,
  React + TypeScript, and Python in the animated stack.
- Randomly select one stack per loop, animate several points toward it, then
  show real matching repository names using the homepage's existing GitHub
  repository data.
- Keep the diagram understandable without motion and honor
  `prefers-reduced-motion`.
- Add pointer- and keyboard-accessible tooltips to project language icons.
- Give project cards moderate rounded corners while leaving the blueprint
  sheet sections square.
- Keep the navbar backdrop full-width, constrain its inner bar to the page's
  `max-w-5xl` content width, and give that bar a rounded border.

## Non-goals

- No new dependency, remote asset, or canvas-based animation.
- Do not change the About-section technology badges, repository data source,
  navigation destinations, or mobile sidebar behavior.
- Do not round every surface or redesign the page's established blueprint
  palette and typography.

## Design direction

- Palette: existing paper `#F4F5F8`, white sheet `#FFFFFF`, ink `#0F172A`,
  line `#CBD5E1`, and cobalt `#4F46E5` (dark cobalt `#818CF8`).
- Type: retain Space Grotesk for headings, Inter for prose, and JetBrains Mono
  for stack and repository labels.
- Layout: keep the diagram in the hero's existing right column; flow
  left-to-right from editor to stack to project names. Keep the surrounding
  page text left-aligned.

```text
┌──────────────────── full-width navbar backdrop ────────────────────┐
│       ┌── page-width rounded inner bar (max-w-5xl) ─────────┐      │
│       │ CCL                 Home  About  Projects  Contact  │      │
│       └─────────────────────────────────────────────────────┘      │
└────────────────────────────────────────────────────────────────────┘

┌── VS Code-style editor ──┐  • • • →  [selected stack] → project names
└──────────────────────────┘           other allowed stacks
```

Motion is one restrained loop: a random stack is selected, several small
cobalt points travel from the editor, and the matching repository names appear.
The reduced-motion state shows the complete static stack/project map instead.
Card rounding is limited to project cards; language tooltips appear on hover
and keyboard focus without changing their meaning or destinations.

## Approaches

1. **Enhance the existing inline SVG and use the repository data already passed
   to the hero (chosen):** preserves the current lightweight blueprint
   illustration and avoids another UI dependency or a separate canvas.
2. **Build a React/canvas animation:** offers more animation control, but adds
   hydration and runtime complexity for a decorative flow.
3. **Use a fixed CSS sequence:** simplest runtime, but it cannot honor the
   requested random stack selection.

## Implementation calls

- Framework-to-project matches come from the GitHub repository's actual
  language and description fields; do not invent project names.
- The navbar remains fixed and edge-to-edge behind its content; only its
  inner bar is page-width and rounded.
- Use semantic focusable language badges and visible tooltips; do not rely on
  `title` alone.
