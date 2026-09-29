import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export const ThemeChangeButton = () => {
  const [isDark, setIsDark] = useState(false);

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

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    if (next) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch (e) {
      // ignore
    }
    setIsDark(next);
  };

  return (
    <button
      id="theme-toggle"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className="group inline-flex items-center gap-2 rounded-lg border border-(--color-border) bg-(--color-bg-muted) px-3 py-2 text-sm font-medium text-(--color-text-secondary) transition-all duration-300 hover:border-(--color-primary) hover:text-(--color-primary) active:scale-[0.97] dark:border-(--color-dark-border) dark:bg-(--color-dark-surface-elevated) dark:text-(--color-dark-text-secondary) dark:hover:border-(--color-dark-primary) dark:hover:text-(--color-dark-primary)"
      onClick={toggleTheme}
    >
      <span
        className="inline-flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-12"
        aria-hidden="true"
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </span>
      {isDark ? "Light" : "Dark"}
    </button>
  );
};
