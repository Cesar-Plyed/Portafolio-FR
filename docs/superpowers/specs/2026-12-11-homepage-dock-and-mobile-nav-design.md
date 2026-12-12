# Design — Homepage dock and mobile navigation

## Intent

Make the homepage's fixed quick actions immediately useful and ensure the
navigation controls match the viewport. Keep the existing blueprint visual
identity rather than replacing the page design.

## Goals

- On the homepage, show only two fixed quick actions: Deployments with its real
  count, and Contact.
- The Deployments action scrolls to the existing deployments sheet; it does not
  duplicate the list in another modal.
- Keep the Contact dialog usable on small screens by keeping its header visible
  while its body scrolls.
- Show an animated hamburger only on mobile; retain the desktop section links.
- Refine spacing and visual hierarchy using the current blueprint tokens.

## Non-goals

- No new dependencies, fabricated deployment counts, or duplicate deployments
  view.
- No rewrite of the approved blueprint palette, page structure, or i18n setup.
- No change to navigation or modal behavior unrelated to the requested controls.

## Approaches

1. **Deployments count + Contact dock (chosen).** Replace the About quick action
   with a count-bearing link to the existing Deployments sheet; retain Contact
   as the modal action. This gives the requested information without duplicating
   content.
2. **Keep About + Contact.** Leave the dock unchanged and put the count only in
   the Deployments sheet. This does not meet the requested dock content.

## Design

- Pass the build-time deployment count into the homepage layout and keep it
  synchronized when the client-side repository fallback or refresh changes the
  list. Do not display a deployment shortcut where no count is available.
- Keep the Contact modal overlay fixed, make its header sticky, and let the
  modal body scroll independently.
- Use the existing `lucide-react` icons for the menu/close transition. Hide the
  button at the desktop navigation breakpoint and respect reduced motion.
- Keep the two fixed quick actions in one compact horizontal row and reserve
  bottom space after the last sheet so they do not obscure page content.
- Polish sheet spacing and contact/deployment surfaces with existing blueprint
  tokens; preserve the bilingual content and current page sections.

## Constraints

- Astro 5, React 19, Tailwind CSS 4; no package installation.
- Preserve keyboard focus handling, reduced-motion behavior, and both locales.
- GitHub service errors remain `Error` values and must not be treated as data.
