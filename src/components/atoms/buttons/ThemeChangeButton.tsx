import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import en from "../../../locales/en-GB.json";
import es from "../../../locales/es-MX.json";

const THEME_CHANGE_EVENT = "theme-change";

export const ThemeChangeButton = () => {
  const [isDark, setIsDark] = useState(false);
  const [i18n, setI18n] = useState(en);

  useEffect(() => {
    if (document.documentElement.lang.startsWith("es")) setI18n(es);
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("theme");
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initialDark = stored === "dark" || (!stored && prefersDark);
      if (initialDark) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      setIsDark(initialDark);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };

    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
  }, []);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    const apply = () => {
      document.documentElement.classList.toggle("dark", next);
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Cross-fade where the browser supports view transitions.
    if (!still && "startViewTransition" in document) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch (e) {
      // ignore
    }
  };

  return (
    <button
      type="button"
      className="group inline-flex items-center gap-2 rounded-lg border border-(--color-border) bg-(--color-bg-muted) px-3 py-2 text-sm font-medium text-(--color-text-secondary) transition-all duration-300 hover:border-(--color-primary) hover:text-(--color-primary) active:scale-[0.97] dark:border-(--color-dark-border) dark:bg-(--color-dark-surface-elevated) dark:text-(--color-dark-text-secondary) dark:hover:border-(--color-dark-primary) dark:hover:text-(--color-dark-primary)"
      onClick={toggleTheme}
    >
      <span
        className="inline-flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-12"
        aria-hidden="true"
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </span>
      {isDark ? i18n["theme.light"] : i18n["theme.dark"]}
    </button>
  );
};
