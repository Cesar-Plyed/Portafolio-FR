import { SITE_URL } from "../config/site";
import { fetchRepositories } from "../services/githubService";

/**
 * Build-time sitemap (no extra dependency).
 * Includes static routes for both locales plus every repo detail page that
 * the same build will actually generate (skipped when the GitHub API is
 * unavailable, so the sitemap never advertises 404s).
 */

const LANGS = ["en-GB", "es-MX"];
// hreflang codes use hyphens (en-GB); underscores are only for og:locale
const HREFLANG: Record<string, string> = { "en-GB": "en-GB", "es-MX": "es-MX" };

function urlEntry(
  path: string,
  alternates: { lang: string; href: string }[] = [],
): string {
  const lastmod = new Date().toISOString().slice(0, 10);
  const links = alternates
    .map(
      (a) =>
        `    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.href}"/>`,
    )
    .join("\n");
  return [
    "  <url>",
    `    <loc>${SITE_URL}${path}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    links,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

function hreflangFor(pathFor: (lang: string) => string) {
  return LANGS.map((lang) => ({
    lang: HREFLANG[lang],
    href: SITE_URL + pathFor(lang),
  }));
}

export async function GET(): Promise<Response> {
  const entries: string[] = [];

  // Language-neutral root (redirects by browser language)
  entries.push(urlEntry("/"));

  // Static pages, with hreflang alternates
  const staticPages = [
    (lang: string) => `/${lang}/`,
    (lang: string) => `/${lang}/about/`,
    (lang: string) => `/${lang}/contact/`,
    (lang: string) => `/${lang}/privacy/`,
    (lang: string) => `/${lang}/disclaimer/`,
  ];
  for (const page of staticPages) {
    entries.push(urlEntry(page(LANGS[0]), hreflangFor(page)));
  }

  // Repo detail pages — only when this build can actually generate them
  const repos = await fetchRepositories("Cesar-Plyed");
  if (!(repos instanceof Error)) {
    for (const repo of repos) {
      const page = (lang: string) => `/${lang}/${repo.name}/`;
      entries.push(urlEntry(page(LANGS[0]), hreflangFor(page)));
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
