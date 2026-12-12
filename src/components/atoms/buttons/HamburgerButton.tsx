import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import en from "../../../locales/en-GB.json";
import es from "../../../locales/es-MX.json";

interface ButtonProps {
    className?: string;
    /** Page locale — drives the accessible name. */
    lang?: string;
}

export const HamburgerButton: React.FC<ButtonProps> = ({
    className = "",
    lang = "en-GB",
}) => {
    const i18n = lang === "es-MX" ? es : en;
    const [isActive, setIsActive] = useState(false);
    
    // Listen for sidebar toggle events from other sources
    useEffect(() => {
        const handleToggle = (event: CustomEvent) => {
            setIsActive(event.detail.isOpen);
        };

        window.addEventListener('sidebar-toggle' as any, handleToggle);

        return () => {
            window.removeEventListener('sidebar-toggle' as any, handleToggle);
        };
    }, []);

    const toggleSidebar = () => {
        const newState = !isActive;
        setIsActive(newState);
        // Dispatch custom event for sidebar
        window.dispatchEvent(new CustomEvent('sidebar-toggle', { 
            detail: { isOpen: newState } 
        }));
    };

    return (
      <button
        id="menu-toggle"
        onClick={toggleSidebar}
        aria-label={isActive ? i18n["nav.closeMenu"] : i18n["nav.openMenu"]}
        aria-expanded={isActive}
        aria-controls="navigation-sidebar"
        className={`focus-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center text-(--color-ink) transition-colors hover:text-(--color-cobalt) dark:text-(--color-dark-ink) dark:hover:text-(--color-dark-cobalt) ${className}`}
      >
        <span className="relative grid h-7 w-7 place-items-center" aria-hidden="true">
          <Menu
            size={24}
            className={`absolute transition-[opacity,transform] duration-200 ease-in-out ${
              isActive ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
            }`}
          />
          <X
            size={24}
            className={`absolute transition-[opacity,transform] duration-200 ease-in-out ${
              isActive ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
            }`}
          />
        </span>
      </button>
    );
};
