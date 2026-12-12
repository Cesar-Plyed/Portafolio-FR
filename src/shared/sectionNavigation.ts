const SCROLL_TARGET_KEY = "portfolio-scroll-target";

export type NavSectionId = "top" | "profile" | "projects" | "contact";

export function isHomePath(pathname: string, lang: string): boolean {
  return pathname === `/${lang}/` || pathname === `/${lang}`;
}

function getScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "auto";
  }
  return "smooth";
}

export function scrollToSectionId(sectionId: string): void {
  if (typeof window === "undefined") return;
  const behavior = getScrollBehavior();
  if (sectionId === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior, block: "start" });
  }
}

/**
 * Scroll to a section on the single main page without adding a `#hash` to the URL.
 * When called from another route (repo detail / legal pages), stores the target
 * in sessionStorage and navigates to `/${lang}/`.
 */
export function navigateToSection(lang: string, sectionId: string): void {
  if (typeof window === "undefined") return;

  if (isHomePath(window.location.pathname, lang)) {
    scrollToSectionId(sectionId);
    return;
  }

  try {
    if (sectionId !== "top") {
      sessionStorage.setItem(SCROLL_TARGET_KEY, sectionId);
    } else {
      sessionStorage.removeItem(SCROLL_TARGET_KEY);
    }
  } catch {
    // ignore storage errors
  }

  window.location.assign(`/${lang}/`);
}

/** Consume any pending cross-page scroll target once on home mount. */
export function consumePendingScrollTarget(): void {
  if (typeof window === "undefined") return;
  try {
    const target = sessionStorage.getItem(SCROLL_TARGET_KEY);
    if (!target) return;
    sessionStorage.removeItem(SCROLL_TARGET_KEY);
    requestAnimationFrame(() => scrollToSectionId(target));
  } catch {
    // ignore storage errors
  }
}
