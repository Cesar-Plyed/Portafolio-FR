import { useEffect, useRef, useState } from 'react';
import { ThemeChangeButton } from '@components/atoms/buttons/ThemeChangeButton';

interface SidebarProps {
  className?: string;
}

interface NavItem {
  label: string;
  href: string;
  icon?: string;
}

const getNavItems = (langPrefix: string): NavItem[] => {
  if (langPrefix === '/es-MX') {
    return [
      { label: 'Inicio', href: `${langPrefix}/` },
      { label: 'Acerca de Mi', href: `${langPrefix}/about` },
      { label: 'Contacto', href: `${langPrefix}/contact` },
    ];
  }

  // default en-GB
  return [
    { label: 'Home', href: `${langPrefix}/` },
    { label: 'About Me', href: `${langPrefix}/about` },
    { label: 'Contact', href: `${langPrefix}/contact` },
  ];
};

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    // Listen for sidebar toggle events
    const handleToggle = (event: CustomEvent) => {
      setIsOpen(event.detail.isOpen);
    };

    window.addEventListener('sidebar-toggle' as any, handleToggle);

    return () => {
      window.removeEventListener('sidebar-toggle' as any, handleToggle);
    };
  }, []);

  // Focus management: move focus into the sidebar when it opens,
  // and return it to the menu button when it closes.
  useEffect(() => {
    if (isOpen) {
      wasOpen.current = true;
      requestAnimationFrame(() => {
        asideRef.current?.querySelector<HTMLElement>('a')?.focus();
      });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      document.getElementById('menu-toggle')?.focus();
    }
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent('sidebar-toggle', { detail: { isOpen: false } }));
  };

  // Escape closes; Tab cycles inside the sidebar while it is open (focus trap)
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusables = asideRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    if (!focusables || focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Close sidebar when clicking on a link
  const handleLinkClick = () => {
    close();
  };

  // Close sidebar when clicking overlay
  const handleOverlayClick = () => {
    close();
  };

  // derive language prefix from current location (client-side)
  const [langPrefix, setLangPrefix] = useState('/es-MX');

  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/en-GB')) setLangPrefix('/en-GB');
    else if (path.startsWith('/es-MX')) setLangPrefix('/es-MX');
    else setLangPrefix('/es-MX');
  }, []);

  const navItems = getNavItems(langPrefix);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 opacity-100 backdrop-blur-[2px] transition-opacity duration-300"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        ref={asideRef}
        id="navigation-sidebar"
        onKeyDown={handleKeyDown}
        className={`fixed left-0 top-0 z-50 h-full w-64 border-r border-(--color-border) bg-(--color-bg-elevated) transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] dark:border-(--color-dark-border) dark:bg-(--color-dark-surface) ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${className}`}
        aria-label="Navigation sidebar"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="border-b border-(--color-border) p-6 dark:border-(--color-dark-border)">
            <h2 className="font-display text-xl font-semibold text-(--color-text-primary) dark:text-(--color-dark-text-primary)">
              Menu
            </h2>
          </div>

          {/* Navigation */}
          <nav aria-label="Menu" className="flex-1 overflow-y-auto p-4 scrollbar-hidden">
            <ul className="list-none space-y-1">
              {navItems.map((item, i) => (
                <li
                  key={item.href}
                  className="cursor-pointer rounded-md px-3 py-2.5 text-(--color-text-secondary) transition-all duration-200 hover:bg-(--color-bg-muted) hover:text-(--color-text-primary) dark:text-(--color-dark-text-secondary) dark:hover:bg-(--color-dark-surface-elevated) dark:hover:text-(--color-dark-text-primary) animate-entrance entrance-delay"
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <a
                    href={item.href}
                    onClick={handleLinkClick}
                    className="flex items-center gap-3 font-medium focus-ring"
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="border-t border-(--color-border) p-6 dark:border-(--color-dark-border)">
            <ThemeChangeButton />
          </div>
        </div>
      </aside>
    </>
  );
};
