#!/usr/bin/env node
/**
 * Generates public/og-image.png (1200×630) for OpenGraph / Twitter cards.
 *
 * Usage: npm run og
 *
 * Renders a self-contained HTML template (fonts inlined as data URIs) with the
 * Chromium binary cached by Playwright, screenshots it at 2× and downsamples
 * for crisp text. No npm dependencies required.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, readdirSync, copyFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir, homedir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const outPath = join(root, "public", "og-image.png");

/** Find the Playwright Chromium binary (version-agnostic). */
function findChrome() {
  const cacheDir = join(homedir(), ".cache", "ms-playwright");
  if (existsSync(cacheDir)) {
    const dirs = readdirSync(cacheDir)
      .filter((d) => d.startsWith("chromium-"))
      .sort()
      .reverse();
    for (const d of dirs) {
      for (const sub of ["chrome-linux64", "chrome-linux"]) {
        const bin = join(cacheDir, d, sub, "chrome");
        if (existsSync(bin)) return bin;
      }
    }
  }
  for (const guess of ["/usr/bin/chromium", "/usr/bin/google-chrome"]) {
    if (existsSync(guess)) return guess;
  }
  throw new Error("No Chromium/Chrome binary found (looked in ms-playwright cache).");
}

const font = (pkg, file) =>
  readFileSync(join(root, "node_modules", "@fontsource", pkg, "files", file))
    .toString("base64");

const face = (family, weight, data) =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${data}) format('woff2')}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
${face("Space Grotesk", 600, font("space-grotesk", "space-grotesk-latin-600-normal.woff2"))}
${face("Inter", 400, font("inter", "inter-latin-400-normal.woff2"))}
${face("Inter", 500, font("inter", "inter-latin-500-normal.woff2"))}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{
  position:relative;
  background:#0C1116;
  color:#F2F4F7;
  font-family:'Inter',system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;
}
/* single soft glow, top right — restrained, matches site dark palette */
.glow{
  position:absolute;top:-200px;right:-140px;width:680px;height:680px;border-radius:50%;
  background:radial-gradient(circle,rgba(74,139,255,.20) 0%,rgba(74,139,255,0) 62%);
}
.glow2{
  position:absolute;bottom:-260px;left:80px;width:560px;height:560px;border-radius:50%;
  background:radial-gradient(circle,rgba(0,150,214,.10) 0%,rgba(0,150,214,0) 62%);
}
/* vertical accent bar — the site's primary accent as structure */
.bar{
  position:absolute;left:56px;top:88px;bottom:88px;width:6px;border-radius:3px;
  background:linear-gradient(180deg,#4A8BFF 0%,#22D3EE 100%);
}
.content{
  position:relative;height:100%;
  padding:0 96px 0 104px;
  display:flex;flex-direction:column;justify-content:center;
}
h1{
  font-family:'Space Grotesk',sans-serif;font-weight:600;
  font-size:80px;line-height:1.04;letter-spacing:-1.5px;
}
.role{
  margin-top:24px;font-size:34px;font-weight:400;color:#8D9BA8;letter-spacing:.1px;
}
.chips{display:flex;gap:14px;margin-top:48px}
.chip{
  border:1px solid #24303C;background:rgba(26,34,45,.75);
  color:#D0D5DD;font-size:22px;font-weight:500;
  padding:11px 24px;border-radius:999px;white-space:nowrap;
}
.url{
  position:absolute;left:104px;bottom:52px;
  color:#8D9BA8;font-size:22px;font-weight:500;letter-spacing:.3px;
}
</style>
</head>
<body>
  <div class="glow"></div>
  <div class="glow2"></div>
  <div class="bar"></div>
  <div class="content">
    <h1>Cesar Eduardo Castañeda López</h1>
    <div class="role">Junior Backend / Full-Stack Developer</div>
    <div class="chips">
      <span class="chip">Java</span>
      <span class="chip">Spring Boot</span>
      <span class="chip">Micronaut</span>
      <span class="chip">Angular</span>
      <span class="chip">Docker</span>
    </div>
  </div>
  <div class="url">portafolio-fr.vercel.app</div>
</body>
</html>`;

const chrome = findChrome();
const workDir = mkdtempSync(join(tmpdir(), "og-"));
const htmlPath = join(workDir, "og.html");
const rawPath = join(workDir, "og@2x.png");
writeFileSync(htmlPath, html);

console.log(`Rendering with: ${chrome}`);
execFileSync(
  chrome,
  [
    "--headless",
    "--no-sandbox",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    "--window-size=1200,630",
    "--virtual-time-budget=4000",
    `--screenshot=${rawPath}`,
    `file://${htmlPath}`,
  ],
  { stdio: ["ignore", "inherit", "inherit"], timeout: 60_000 },
);

if (!existsSync(rawPath)) {
  throw new Error("Chromium did not produce a screenshot.");
}

// Downsample the 2400×1260 capture to exactly 1200×630 (supersampled = crisp text)
execFileSync("magick", [rawPath, "-resize", "1200x630!", outPath], { stdio: "inherit" });

rmSync(workDir, { recursive: true, force: true });

const kb = Math.round(statSync(outPath).size / 1024);
console.log(`✓ ${outPath} (${kb} KB, 1200×630)`);
