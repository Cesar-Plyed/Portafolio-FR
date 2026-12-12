import { useEffect, useState } from 'react';
import { HamburgerButton } from '@components/atoms/buttons/HamburgerButton';
import { ThemeChangeButton } from '@components/atoms/buttons/ThemeChangeButton';
import {
  consumePendingScrollTarget,
  isHomePath,
  navigateToSection,
  type NavSectionId,
} from '@shared/sectionNavigation';
import en from '../../locales/en-GB.json';
import es from '../../locales/es-MX.json';

export interface NavbarProps {
  title?: string;
  className?: string;
  lang?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title, className = '', lang = 'en-GB' }) => {
  const [activeSection, setActiveSection] = useState<NavSectionId | null>('top');
  const i18n = lang === 'es-MX' ? es : en;
  const [hugging, setHugging] = useState(false);

  // Full-width at the very top; hugs the content column once the page scrolls.
  useEffect(() => {
    const update = () => setHugging(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const navLinks: { id: NavSectionId; label: string }[] = [
    { id: 'top', label: i18n['nav.home'] },
    { id: 'profile', label: i18n['nav.about'] },
    { id: 'projects', label: i18n['nav.projects'] },
    { id: 'contact', label: i18n['nav.contact'] },
  ];

  useEffect(() => {
    if (!isHomePath(window.location.pathname, lang)) {
      setActiveSection(null);
      return;
    }

    consumePendingScrollTarget();

    let ticking = false;
    const sectionOrder: NavSectionId[] = ['profile', 'projects', 'contact'];

    const updateActive = () => {
      const scrollY = window.scrollY;
      if (scrollY < 160) {
        setActiveSection('top');
        ticking = false;
        return;
      }

      // If near the very bottom, activate the last visible section
      if (
        window.innerHeight + scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveSection('contact');
        ticking = false;
        return;
      }

      let current: NavSectionId = 'top';
      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 140) {
          current = id;
        }
      }
      setActiveSection(current);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateActive);
        ticking = true;
      }
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [lang]);

  return (
    <nav
      aria-label={i18n['nav.main']}
      data-hug={hugging}
      className={`nav-shell fixed inset-x-0 top-0 z-50 ${className}`}
    >
      <div className="nav-bar">
        <div className="nav-content">
            {/* Logo/Title */}
            <div className="shrink-0">
              <a
                href={`/${lang}/`}
                onClick={(e) => {
                  if (isHomePath(window.location.pathname, lang)) {
                    e.preventDefault();
                    navigateToSection(lang, 'top');
                  }
                }}
                className="focus-ring inline-flex items-center gap-2.5 font-display text-lg sm:text-2xl font-semibold tracking-tight transition-colors duration-200 text-(--color-text-primary) hover:text-(--color-primary) dark:text-(--color-dark-text-primary) dark:hover:text-(--color-dark-primary)"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 items-center border border-(--color-line) bg-(--color-paper) px-2 font-mono text-xs font-medium tracking-[0.12em] text-(--color-ink) dark:border-(--color-dark-line) dark:bg-(--color-dark-paper) dark:text-(--color-dark-ink)"
                >
                  CCL
                </span>
                <span className="max-w-[58vw] truncate">{title}</span>
              </a>
            </div>

            {/* Desktop section links (follow active section without URL hashes) */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ id, label }) => {
                const isActive = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigateToSection(lang, id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`focus-ring cursor-pointer px-3 py-1.5 font-mono text-xs tracking-wide transition-colors duration-200 border-b-2 ${
                      isActive
                        ? 'border-(--color-cobalt) text-(--color-cobalt) dark:border-(--color-dark-cobalt) dark:text-(--color-dark-cobalt)'
                        : 'border-transparent text-(--color-muted) hover:text-(--color-ink) dark:text-(--color-dark-muted) dark:hover:text-(--color-dark-ink)'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              <ThemeChangeButton />
            </div>

            {/* Hamburger Button */}
            <div className="flex items-center md:hidden">
              <HamburgerButton lang={lang} />
            </div>
        </div>
        <span className="nav-progress" aria-hidden="true" />
      </div>
    </nav>
  );
};
