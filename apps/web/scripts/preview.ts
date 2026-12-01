#!/usr/bin/env bun
/**
 * Serves `apps/web/dist` the way GitHub Pages does: under `WEB_BASE_URL`, with
 * `404.html` (status 404) for unknown paths. Service workers need a secure
 * context, which `localhost` counts as.
 *
 *   bun run preview:web            # from the repo root; builds first
 *   PORT=4000 bun run preview      # from apps/web, serves the existing dist
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

import { site } from '../site.config';

const dist = join(import.meta.dirname, '../dist');
const port = Number(process.env.PORT ?? 4173);
const { baseUrl } = site;

if (!existsSync(join(dist, 'index.html'))) {
  console.error('✗ apps/web/dist is missing. Run `bun run build:web` from the repo root first.');
  process.exit(1);
}

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);

  if (baseUrl && (path === '/' || path === baseUrl)) {
    res.writeHead(301, { Location: `${baseUrl}/` }).end();
    return;
  }

  let file: string | undefined;
  if (path.startsWith(`${baseUrl}/`)) {
    const rel = normalize(path.slice(baseUrl.length)).replace(/^([/\\])+/, '');
    const candidate = join(dist, rel);
    if (candidate.startsWith(dist)) {
      if (existsSync(candidate) && statSync(candidate).isFile()) file = candidate;
      else if (existsSync(join(candidate, 'index.html'))) file = join(candidate, 'index.html');
    }
  }

  const status = file ? 200 : 404;
  const served = file ?? join(dist, '404.html');
  res.writeHead(status, {
    'Content-Type': types[extname(served)] ?? 'application/octet-stream',
    // Like Pages: short-lived caching, so the service worker is what makes it offline.
    'Cache-Control': 'max-age=600',
  });
  res.end(readFileSync(served));
  console.log(`${status} ${req.method} ${path}`);
}).listen(port, () => {
  console.log(`▶ Serving apps/web/dist at http://localhost:${port}${baseUrl}/`);
});
