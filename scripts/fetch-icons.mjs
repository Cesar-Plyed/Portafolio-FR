#!/usr/bin/env node
/**
 * One-time icon fetcher — run manually: `node scripts/fetch-icons.mjs`.
 *
 * Downloads the language logo SVGs (Iconify `logos:*` names declared in
 * src/types/languageIcons.ts) and writes them to src/data/languageIcons.json
 * so ProjectCard can render inline SVG with ZERO third-party runtime requests
 * (no more api.iconify.design calls leaking visitor IPs).
 *
 * The generated file is committed; the site build never runs this script.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mapFile = join(root, "src", "types", "languageIcons.ts");
const outFile = join(root, "src", "data", "languageIcons.json");

const source = readFileSync(mapFile, "utf8");
const entries = [...source.matchAll(/(\w+)\s*:\s*"([\w-]+:[\w-]+)"/g)].map(
  ([, lang, icon]) => [lang, icon],
);

if (entries.length === 0) {
  console.error("No icon entries parsed from languageIcons.ts");
  process.exit(1);
}

/** Minimal sanitizer: brand logos should never carry scripts/handlers. */
function sanitizeSvg(svg) {
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

const out = {};
for (const [lang, icon] of entries) {
  const url = `https://api.iconify.design/${icon.replace(":", "/")}.svg`;
  const res = await fetch(url, { headers: { Accept: "image/svg+xml" } });
  if (!res.ok) {
    console.error(`✗ ${lang} (${icon}) → HTTP ${res.status}`);
    process.exit(1);
  }
  const svg = sanitizeSvg((await res.text()).trim());
  if (!svg.startsWith("<svg")) {
    console.error(`✗ ${lang} (${icon}) → not an SVG`);
    process.exit(1);
  }
  out[lang] = svg;
  console.log(`✓ ${lang} (${icon})`);
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(out, null, 2) + "\n");
console.log(`\nWrote ${Object.keys(out).length} icons → src/data/languageIcons.json`);
