# Web app (GitHub Pages)

The same Expo web build that Tauri embeds is also published as an installable, offline **PWA** on GitHub Pages. `apps/web` packages it:

```
native#export:pages  →  apps/native/dist-pages   (Expo export with the base path)
web#build            →  apps/web/dist            (+ manifest, icons, service worker, head tags, 404.html, …)
```

## Commands

```sh
bun run web             # Expo web dev server (no service worker in dev)
bun run build:web       # export + package into apps/web/dist (Turbo-cached)
bun run preview:web     # build, then serve dist like Pages does: http://localhost:4173/<base>/
```

All three read the same env vars:

| Variable | Example | Used for |
| --- | --- | --- |
| `WEB_BASE_URL` | `/expo-everywhere` | Path the app is served under. Empty or `/` for a root or custom domain. |
| `WEB_SITE_URL` | `https://<user>.github.io` | Origin for the canonical URL, Open Graph tags, `sitemap.xml` and the `robots.txt` sitemap line. Optional; those are left out without it. |

```sh
WEB_BASE_URL=/expo-everywhere WEB_SITE_URL=https://me.github.io bun run preview:web
```

Nothing deploy-specific is hard-coded, so forks and custom domains work as-is.

## Two web exports, kept apart

| | Tauri (`export:web`) | Pages (`export:pages`) |
| --- | --- | --- |
| Output | `apps/native/dist` (`frontendDist`) | `apps/native/dist-pages` |
| Base path | always `/` | `WEB_BASE_URL` |
| Service worker | none | registered |

`app.config.ts` only applies `experiments.baseUrl` when `EXPO_PUBLIC_WEB_TARGET=pages`, and only the `export:pages` script sets that. A `WEB_BASE_URL` left in your shell therefore can't leak into the desktop build. The same flag turns on service-worker registration, so the Tauri bundle doesn't contain that code at all.

## Deploy

`.github/workflows/deploy-web.yml` builds and deploys on every push to `main`, on `web-v*` tags, and on manual runs.

One-time setup:

1. Push the repo to GitHub (`git remote add origin …`).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. Push to `main` (or run the workflow). The site appears at `https://<owner>.github.io/<repo>/`.

`actions/configure-pages` supplies the defaults: `WEB_BASE_URL=/<repo>` and `WEB_SITE_URL=https://<owner>.github.io`, or `''` and your domain once a custom domain is set. To override them, add repo **variables** (not secrets) named `WEB_BASE_URL` / `WEB_SITE_URL`. For example, set `WEB_BASE_URL` to `/` to serve from the root.

### Custom domain

Set it under **Settings → Pages → Custom domain**. GitHub stores it in the Pages config, so the next deploy picks it up through `configure-pages` and builds for `/`. You don't need a `CNAME` file when deploying with Actions.

### What Pages gets

- **SPA fallback:** `404.html` is a copy of `index.html`, so deep links and refreshes (`/<base>/settings`) boot the app and Expo Router renders the right screen. Pages still returns HTTP 404 for those URLs. Browsers don't care, but crawlers may, which is why the routes are also listed in `sitemap.xml`.
- **`.nojekyll`:** only needed for branch-based Pages, where Jekyll would otherwise drop `_expo/`. It's harmless with Actions.
- **`robots.txt`**, plus **`sitemap.xml`** when `WEB_SITE_URL` is set. Routes come from the files in `apps/native/src/app/`.

## PWA

- **Manifest:** `manifest.webmanifest`, with name, description, icons (192/512, plus 512 as maskable), `display: standalone`, and `start_url`/`scope`/`id` set to the base URL.
- **Icons:** `apps/web/public/icons`, generated from `apps/native/assets/images/icon.png`. After changing the app icon, run `bun run --cwd apps/web icons` (needs ImageMagick). The icon has to be full-bleed, with its artwork inside the central 80% circle, because it doubles as the maskable icon.
- **Head tags:** the manifest link, `theme-color` for light and dark (updated at runtime to follow the in-app theme), `apple-touch-icon`, iOS standalone meta, description, canonical URL, and Open Graph/Twitter tags.
- **Service worker** (`apps/web/src/sw.js`, generated into `dist/sw.js`):
  - Precaches the whole export on first visit, so the app works offline after that.
  - Answers every in-app navigation with the cached `index.html`.
  - Names its caches `<slug>-precache-<content hash>`, so every deploy with changes produces a new worker. Old caches belonging to this app are deleted, and other sites on the same origin are left alone.
- **Updates:** when a new worker has finished installing, the app shows a toast, "A new version is available. **Reload**" (`apps/native/src/lib/pwa.ts`). Tapping it activates the new worker and reloads. Open tabs and installed apps check for a new version when they come back to the foreground.

## Security

Pages can't set response headers, so the CSP is a `<meta>` tag defined in `apps/web/site.config.ts`. It matches the desktop policy: `'self'` only for scripts, data and workers, and no network access to other origins. `frame-ancestors` doesn't work in `<meta>`, so the site can be framed.

The one exception is the small inline theme script in `apps/native/public/index.html` (Expo's HTML template for web). It paints the saved light/dark mode and highlight color before the app's JS loads, so pages don't flash. The build adds its `sha256` hash to `script-src`, and Tauri hashes it for the desktop build. If you edit the script, both pick up the new hash on their own.

## Where data lives

Everything is in **this browser's IndexedDB** for the site's origin. The database is named `<slug>-db` (`expo-everywhere-db`). All of a user's Pages sites share `<user>.github.io`, so a generic name like `app` could collide with another project.

- The app calls `navigator.storage.persist()` on the first tap or click. Chrome decides silently; Firefox asks. This keeps the browser from evicting the data when the device is low on storage.
- Clearing site data, using a private window, or switching browsers or devices means starting empty. Settings → Data says so and points to **Export data**.
- An installed PWA shares storage with the browser tab on the same origin. iOS is the exception: a Home Screen app gets its own storage, separate from Safari.

## Checks

```sh
WEB_BASE_URL=/expo-everywhere bun run preview:web
```

- Open `/expo-everywhere/settings` directly. It should render Settings.
- DevTools → Application: the manifest has no errors and the service worker is active.
- Go offline (or stop the server) and reload. The app and its data should still be there.
- Lighthouse → PWA / Performance.
- Install it from desktop Chrome, Android Chrome, and iOS Safari (Share → Add to Home Screen).

`bun run build:web` fails if the export was built for a different `WEB_BASE_URL`, or if any root-relative URL in `index.html` falls outside the base path.
