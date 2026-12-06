#!/usr/bin/env bun
/**
 * Turns the Expo web export (`apps/native/dist-pages`, built by
 * `native#export:pages` with the same `WEB_BASE_URL`) into the GitHub Pages
 * site in `apps/web/dist`:
 *
 *   - PWA: web app manifest, icons, generated service worker
 *   - <head>: manifest/icon links, theme-color, iOS standalone meta, SEO/Open Graph, CSP
 *   - Pages: `404.html` SPA fallback, `.nojekyll`, `robots.txt`, `sitemap.xml`
 *
 * Run through Turbo (`bun run build:web`) so the export is built first.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { site } from '../site.config';

const root = join(import.meta.dirname, '..');
const exportDir = join(root, '../native/dist-pages');
const routesDir = join(root, '../native/src/app');
const out = join(root, 'dist');
const { baseUrl } = site;

const fail = (message: string): never => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

// --- 1. Copy the export -----------------------------------------------------

if (!existsSync(join(exportDir, 'index.html'))) {
  fail('apps/native/dist-pages is missing. Run `bun run build:web` from the repo root.');
}
rmSync(out, { recursive: true, force: true });
cpSync(exportDir, out, { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
rmSync(join(out, 'metadata.json'), { force: true });

// --- 2. Check the export was built for this base URL ------------------------

let html = readFileSync(join(out, 'index.html'), 'utf8');
const scriptSrcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1] ?? '');
if (scriptSrcs.length === 0) fail('index.html has no <script src> tags');
for (const src of scriptSrcs) {
  if (!src.startsWith(`${baseUrl}/_expo/`)) {
    fail(
      `index.html loads "${src}", which doesn't match WEB_BASE_URL="${baseUrl}". ` +
        'Rebuild the export with the same WEB_BASE_URL (Turbo does this when you use `bun run build:web`).',
    );
  }
}

// --- 3. Web app manifest -----------------------------------------------------

const icon = (file: string) => `${baseUrl}/icons/${file}`;
const manifest = {
  id: `${baseUrl}/`,
  name: site.name,
  short_name: site.shortName,
  description: site.description,
  lang: site.lang,
  start_url: `${baseUrl}/`,
  scope: `${baseUrl}/`,
  display: 'standalone',
  orientation: 'any',
  background_color: site.colors.light,
  theme_color: site.colors.light,
  categories: ['productivity', 'utilities'],
  icons: [
    { src: icon('icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: icon('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
    // The app icon is full-bleed with its glyph inside the maskable safe zone.
    { src: icon('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
writeFileSync(join(out, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);

// --- 4. <head> tags ----------------------------------------------------------

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (attr: 'name' | 'property', key: string, content: string) =>
  `<meta ${attr}="${key}" content="${esc(content)}" />`;

const { appUrl } = site;
const ogImage = appUrl ? `${appUrl}icons/icon-512.png` : undefined;
// Inline scripts (the theme boot script in apps/native/public/index.html) are
// allowed by hash, so `script-src` can stay `'self'` otherwise.
const inlineScriptHashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (m) =>
    `'sha256-${createHash('sha256')
      .update(m[1] ?? '')
      .digest('base64')}'`,
);
const csp = inlineScriptHashes.length
  ? site.csp.replace("script-src 'self'", `script-src 'self' ${inlineScriptHashes.join(' ')}`)
  : site.csp;
if (inlineScriptHashes.length && csp === site.csp) {
  fail('site.csp needs a "script-src \'self\'" directive to allow the inline scripts');
}

const head = [
  `<meta http-equiv="Content-Security-Policy" content="${esc(csp)}" />`,
  meta('name', 'description', site.description),
  meta('name', 'color-scheme', 'light dark'),
  `<meta name="theme-color" content="${site.colors.light}" media="(prefers-color-scheme: light)" />`,
  `<meta name="theme-color" content="${site.colors.dark}" media="(prefers-color-scheme: dark)" />`,
  `<link rel="manifest" href="${baseUrl}/manifest.webmanifest" />`,
  `<link rel="apple-touch-icon" href="${icon('apple-touch-icon.png')}" />`,
  meta('name', 'mobile-web-app-capable', 'yes'),
  meta('name', 'apple-mobile-web-app-capable', 'yes'),
  meta('name', 'apple-mobile-web-app-title', site.shortName),
  meta('name', 'apple-mobile-web-app-status-bar-style', 'default'),
  appUrl ? `<link rel="canonical" href="${esc(appUrl)}" />` : '',
  meta('property', 'og:type', 'website'),
  meta('property', 'og:site_name', site.name),
  meta('property', 'og:title', site.name),
  meta('property', 'og:description', site.description),
  appUrl ? meta('property', 'og:url', appUrl) : '',
  ogImage ? meta('property', 'og:image', ogImage) : '',
  meta('name', 'twitter:card', 'summary'),
  meta('name', 'twitter:title', site.name),
  meta('name', 'twitter:description', site.description),
  ogImage ? meta('name', 'twitter:image', ogImage) : '',
]
  .filter(Boolean)
  .map((tag) => `    ${tag}`)
  .join('\n');

html = html
  .replace('<html lang="en">', `<html lang="${site.lang}">`)
  // Expo's template ships the JSX spelling; browsers only understand `http-equiv`.
  .replace('httpEquiv="X-UA-Compatible"', 'http-equiv="X-UA-Compatible"')
  // CSP must come before anything it governs, so put the tags right after the charset.
  .replace(/(<meta charset="utf-8"\s*\/?>)/, `$1\n${head}`);
if (!html.includes('rel="manifest"')) fail('could not inject <head> tags into index.html');

// --- 5. Base URL check: every root-relative URL must live under the base ----

if (baseUrl) {
  const stray = [...html.matchAll(/(?:src|href)="(\/[^"]*)"/g)]
    .map((m) => m[1] ?? '')
    .filter((url) => !url.startsWith(`${baseUrl}/`));
  if (stray.length) fail(`index.html has URLs outside ${baseUrl}/: ${stray.join(', ')}`);
}

writeFileSync(join(out, 'index.html'), html);
// GitHub Pages serves 404.html for unknown paths, so deep links and refreshes
// (e.g. /settings) boot the SPA and Expo Router renders the right screen.
writeFileSync(join(out, '404.html'), html);
// Without this, Jekyll drops folders starting with `_` (like `_expo/`).
writeFileSync(join(out, '.nojekyll'), '');

// --- 6. robots.txt + sitemap.xml --------------------------------------------

/** Static routes from the Expo Router app dir: `index` → `/`, skip `_layout`, `+not-found`, groups. */
const routes = readdirSync(routesDir)
  .filter((file) => /^[a-z0-9-]+\.tsx$/.test(file))
  .map((file) => file.replace(/\.tsx$/, ''))
  .map((name) => (name === 'index' ? '' : name))
  .sort();

const robots = ['User-agent: *', 'Allow: /'];
if (appUrl) {
  const urls = routes.map((route) => `  <url><loc>${esc(appUrl + route)}</loc></url>`).join('\n');
  writeFileSync(
    join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  robots.push('', `Sitemap: ${appUrl}sitemap.xml`);
}
writeFileSync(join(out, 'robots.txt'), `${robots.join('\n')}\n`);

// --- 7. Service worker ------------------------------------------------------

const notPrecached = new Set(['404.html', '.nojekyll', 'robots.txt', 'sitemap.xml', 'sw.js']);
const files = listFiles(out)
  .map((file) => relative(out, file).split(sep).join('/'))
  .filter((file) => !notPrecached.has(file))
  .sort();

const hash = createHash('sha256');
for (const file of files) hash.update(file).update(readFileSync(join(out, file)));
const version = hash.digest('hex').slice(0, 12);

const cachePrefix = `${site.slug}-precache-`;
const swConfig = {
  base: baseUrl,
  cachePrefix,
  cacheName: `${cachePrefix}${version}`,
  precache: files.map((file) => `${baseUrl}/${file}`),
};
const swTemplate = readFileSync(join(root, 'src/sw.js'), 'utf8');
const placeholder = 'const CONFIG = __SW_CONFIG__;';
if (!swTemplate.includes(placeholder)) fail(`src/sw.js must contain "${placeholder}"`);
const sw = swTemplate.replace(
  placeholder,
  () => `const CONFIG = ${JSON.stringify(swConfig, null, 2)};`,
);
writeFileSync(join(out, 'sw.js'), sw);

const size = files.reduce((sum, file) => sum + readFileSync(join(out, file)).byteLength, 0);
console.log(
  `✓ apps/web/dist for ${appUrl ?? `${baseUrl || '/'} (set WEB_SITE_URL for canonical URLs + sitemap)`}\n` +
    `  service worker ${version}: ${files.length} files, ${(size / 1024 / 1024).toFixed(1)} MB precached`,
);

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}
