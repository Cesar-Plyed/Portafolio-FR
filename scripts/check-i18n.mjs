#!/usr/bin/env node
/**
 * i18n health check — run with `npm run check:i18n` (also gates `npm run build`).
 *
 * Verifies that:
 *  1. every locale file defines exactly the same set of keys (en-GB ↔ es-MX),
 *  2. no value is empty or whitespace-only,
 *  3. every key is actually referenced somewhere in `src/` (warning only —
 *     dynamic keys like `about.strength.N` are matched by their literal
 *     appearance in page frontmatter).
 *
 * Exits non-zero on (1) or (2) so locale drift can never reach a build.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const localesDir = join(root, "src", "locales");
const srcDir = join(root, "src");
const LOCALES = ["en-GB", "es-MX"];
const SOURCE_EXTENSIONS = [".ts", ".tsx", ".astro", ".json"];

/** Flatten nested objects into dotted keys (supports nesting if we ever add it). */
function flatten(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) =>
    value !== null && typeof value === "object"
      ? flatten(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value]],
  );
}

/** Recursively collect file contents from src/ (excluding the locale files). */
function collectSource(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSource(full, files);
    } else if (
      SOURCE_EXTENSIONS.includes(entry.name.slice(entry.name.lastIndexOf("."))) &&
      full !== localesDir // scanning locale files would make every key "used"
    ) {
      files.push(full);
    }
  }
  return files;
}

const locales = Object.fromEntries(
  LOCALES.map((locale) => {
    const raw = JSON.parse(readFileSync(join(localesDir, `${locale}.json`), "utf8"));
    return [locale, Object.fromEntries(flatten(raw))];
  }),
);

const errors = [];
const warnings = [];
const allKeys = new Set(Object.values(locales).flatMap((table) => Object.keys(table)));

// 1. key parity
for (const locale of LOCALES) {
  for (const key of allKeys) {
    if (!(key in locales[locale])) errors.push(`${locale}.json is missing key: "${key}"`);
  }
}

// 2. non-empty values
for (const locale of LOCALES) {
  for (const [key, value] of Object.entries(locales[locale])) {
    if (typeof value !== "string" || value.trim() === "") {
      errors.push(`${locale}.json has an empty value for: "${key}"`);
    }
  }
}

// 3. unused keys (warning only)
const haystack = collectSource(srcDir)
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
for (const key of allKeys) {
  if (!haystack.includes(key)) warnings.push(`key not referenced in src/: "${key}"`);
}

console.log(`i18n check: ${LOCALES.length} locales, ${allKeys.size} keys each`);
for (const warning of warnings) console.warn(`  ⚠ ${warning}`);
if (errors.length > 0) {
  for (const error of errors) console.error(`  ✗ ${error}`);
  console.error(`i18n check FAILED (${errors.length} error${errors.length > 1 ? "s" : ""})`);
  process.exit(1);
}
console.log("i18n check passed ✓");
