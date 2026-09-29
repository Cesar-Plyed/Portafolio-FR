import React, { useEffect, useRef, useState } from "react";
import { fetchReadmeHtml } from "@service/githubService";

interface ReadmePreviewProps {
  username: string;
  repo: string;
  /** Rendered HTML fetched at build time (when a token is available). */
  initialHtml?: string | null;
  lang?: string;
}

type Status = "idle" | "loading" | "ready" | "empty" | "error";

export default function ReadmePreview({
  username,
  repo,
  initialHtml = null,
  lang = "en-GB",
}: ReadmePreviewProps) {
  const [status, setStatus] = useState<Status>(initialHtml ? "ready" : "idle");
  const [html, setHtml] = useState<string | null>(initialHtml);
  const containerRef = useRef<HTMLDivElement>(null);
  const fetchedRef = useRef(false);

  const strings = {
    "en-GB": {
      title: "README",
      loading: "Loading README…",
      empty: "This repository has no README file.",
      error: "Couldn't load the README. Open it on GitHub instead.",
      open: "View on GitHub",
    },
    "es-MX": {
      title: "README",
      loading: "Cargando README…",
      empty: "Este repositorio no tiene archivo README.",
      error: "No se pudo cargar el README. Ábrelo directamente en GitHub.",
      open: "Ver en GitHub",
    },
  };
  const t = strings[lang as keyof typeof strings] || strings["en-GB"];

  useEffect(() => {
    if (initialHtml || fetchedRef.current) return;

    const el = containerRef.current;
    if (!el) return;

    const load = async () => {
      fetchedRef.current = true;
      setStatus("loading");
      const result = await fetchReadmeHtml(username, repo);
      if (result instanceof Error) {
        setStatus("error");
      } else if (result === null || !result.trim()) {
        setStatus("empty");
      } else {
        setHtml(result);
        setStatus("ready");
      }
    };

    // Lazy-load only when the section approaches the viewport.
    if (!("IntersectionObserver" in window)) {
      void load();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [username, repo, initialHtml]);

  return (
    <section
      ref={containerRef}
      className="animate-entrance rounded-xl border border-(--color-border) bg-(--color-bg-elevated) shadow-sm dark:border-(--color-dark-border) dark:bg-(--color-dark-surface)"
      aria-label={t.title}
    >
      <div className="border-b border-(--color-border) px-6 py-4 dark:border-(--color-dark-border)">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
          {t.title}
        </h2>
      </div>

      <div className="p-6">
        {status === "idle" || status === "loading" ? (
          <div className="space-y-3" aria-busy="true">
            <div className="h-4 w-2/5 animate-pulse rounded bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)" />
            <div className="h-3 w-full animate-pulse rounded bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-(--color-bg-muted) dark:bg-(--color-dark-surface-elevated)" />
            <span className="sr-only">{t.loading}</span>
          </div>
        ) : status === "empty" ? (
          <p className="text-sm text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
            {t.empty}
          </p>
        ) : status === "error" ? (
          <div className="flex flex-col items-start gap-2">
            <p className="text-sm text-(--color-text-muted) dark:text-(--color-dark-text-muted)">
              {t.error}
            </p>
            <a
              href={`https://github.com/${username}/${repo}#readme`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-(--color-primary) hover:underline dark:text-(--color-dark-primary)"
            >
              {t.open}
            </a>
          </div>
        ) : (
          <div
            className="readme-preview"
            // GitHub returns pre-sanitized HTML from its README endpoint.
            dangerouslySetInnerHTML={{ __html: html ?? "" }}
          />
        )}
      </div>

      <style>{`
        .readme-preview { color: var(--color-text-secondary); font-size: 0.9375rem; line-height: 1.7; overflow-wrap: break-word; }
        .dark .readme-preview { color: var(--color-dark-text-secondary); }
        .readme-preview > * + * { margin-top: 1rem; }
        .readme-preview h1, .readme-preview h2 { font-family: var(--font-display); font-weight: 600; color: var(--color-text-primary); padding-bottom: 0.35rem; border-bottom: 1px solid var(--color-border); }
        .dark .readme-preview h1, .dark .readme-preview h2 { color: var(--color-dark-text-primary); border-color: var(--color-dark-border); }
        .readme-preview h1 { font-size: 1.6em; }
        .readme-preview h2 { font-size: 1.3em; margin-top: 1.75rem; }
        .readme-preview h3 { font-family: var(--font-display); font-size: 1.1em; font-weight: 600; color: var(--color-text-primary); margin-top: 1.4rem; }
        .dark .readme-preview h3 { color: var(--color-dark-text-primary); }
        .readme-preview h4, .readme-preview h5, .readme-preview h6 { font-weight: 600; margin-top: 1.2rem; }
        .readme-preview p { margin-top: 0.75rem; }
        .readme-preview ul, .readme-preview ol { padding-left: 1.5rem; margin-top: 0.75rem; }
        .readme-preview ul { list-style: disc; }
        .readme-preview ol { list-style: decimal; }
        .readme-preview li + li { margin-top: 0.25rem; }
        .readme-preview a { color: var(--color-primary); text-decoration: underline; text-underline-offset: 2px; }
        .dark .readme-preview a { color: var(--color-dark-primary); }
        .readme-preview code { font-family: var(--font-mono); font-size: 0.875em; background: var(--color-bg-muted); padding: 0.15em 0.4em; border-radius: 4px; }
        .dark .readme-preview code { background: var(--color-dark-surface-elevated); }
        .readme-preview pre { background: var(--color-bg-muted); border: 1px solid var(--color-border); padding: 1rem; border-radius: 8px; overflow-x: auto; margin-top: 1rem; }
        .dark .readme-preview pre { background: var(--color-dark-bg); border-color: var(--color-dark-border); }
        .readme-preview pre code { background: none; padding: 0; font-size: 0.85em; }
        .readme-preview img { max-width: 100%; border-radius: 8px; margin-top: 1rem; }
        .readme-preview blockquote { border-left: 3px solid var(--color-border); padding-left: 1rem; color: var(--color-text-muted); margin-top: 1rem; }
        .dark .readme-preview blockquote { border-color: var(--color-dark-border); color: var(--color-dark-text-muted); }
        .readme-preview table { width: 100%; border-collapse: collapse; margin-top: 1rem; display: block; overflow-x: auto; }
        .readme-preview th, .readme-preview td { border: 1px solid var(--color-border); padding: 0.5rem 0.75rem; text-align: left; }
        .dark .readme-preview th, .dark .readme-preview td { border-color: var(--color-dark-border); }
        .readme-preview th { background: var(--color-bg-muted); font-weight: 600; }
        .dark .readme-preview th { background: var(--color-dark-surface-elevated); }
        .readme-preview hr { border: none; border-top: 1px solid var(--color-border); margin-top: 1.5rem; }
        .dark .readme-preview hr { border-color: var(--color-dark-border); }
      `}</style>
    </section>
  );
}
