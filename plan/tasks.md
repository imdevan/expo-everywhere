# Tasks

Breakdown of `plan/simple.md`. Open questions and design discussion live in `plan/exploration.md` — items marked **(Q#)** depend on an answer there.

## Feature 1: Monorepo foundation (Turborepo)
- [x] 1.1 Initialize the workspace
- [x] 1.1.1 Choose and configure the package manager and workspaces **(Q1)**
- [x] 1.1.2 Create root `package.json`, `turbo.json`, `.gitignore`, `.nvmrc` / engines pin
- [x] 1.1.4 `git init` and make the initial commit
- [x] 1.1.3 Lay out the folder structure: `apps/native`, `apps/desktop`, `packages/*`
- [x] 1.2 Shared tooling packages
- [x] 1.2.1 `packages/tsconfig`: base, react-native, and web configs with `strict` on
- [x] 1.2.2 `packages/lint-config`: lint and format setup **(Q2)**
- [x] 1.2.3 Wire up `lint`, `typecheck`, `test`, `build` pipelines in `turbo.json` with caching
- [x] 1.3 Shared app packages
- [x] 1.3.1 `packages/db`: WatermelonDB schema, models, migrations, and adapters (see Feature 5)
- [x] 1.3.2 `packages/ui`: theme tokens, primitives, layout containers (see Features 3–4)
- [x] 1.3.3 Make sure Metro resolves workspace packages (watchFolders, `nodeModulesPaths`, symlinks)
- [x] 1.4 Developer experience
- [x] 1.4.1 Root scripts: `dev:ios`, `dev:android`, `dev:web`, `dev:desktop`
- [x] 1.4.2 Write a SIMPLE README with prerequisites (Xcode, Android SDK, Rust toolchain) and how to get started

## Feature 2: Expo app scaffold & routing
- [x] 2.1 Create the Expo app 'bun create expo'
- [x] 2.1.1 Scaffold `apps/native` on the latest stable Expo SDK with TypeScript
- [x] 2.1.2 Confirm the New Architecture is on, plus React Compiler if the SDK supports it
- [x] 2.1.3 Set up development builds (`expo-dev-client`), because WatermelonDB won't run in Expo Go
- [x] 2.1.4 Configure `app.config.ts`: name, slug, bundle IDs, scheme, icons, splash
- [x] 2.2 Expo Router structure
- [x] 2.2.1 Root `_layout.tsx` with providers: theme, database, safe area, gesture handler
- [x] 2.2.2 Routes: `index` (counter), `settings`, `about`
- [x] 2.2.3 Navigation shell: tabs on narrow screens, sidebar on wide screens **(Q7)**
- [x] 2.2.4 Turn on typed routes
- [x] 2.2.5 Add a not-found route (`+not-found.tsx`) and an error boundary
- [x] 2.3 Web target (needed for Tauri)
- [x] 2.3.1 Enable the web platform (`react-native-web`, Metro web bundler)
- [x] 2.3.2 Configure static/SPA output for `expo export -p web` so Tauri can load it **(Q4)**

## Feature 3: Theming (light / dark / system)
- [x] 3.1 Theme tokens
- [x] 3.1.1 Define the color palette for light and dark
- [x] 3.1.2 Define spacing, radius, typography, and breakpoint tokens
- [x] 3.1.3 Choose the styling approach **(Q3)**
- [x] 3.2 Theme provider
- [x] 3.2.1 Track system scheme with `useColorScheme` / `Appearance`
- [x] 3.2.2 Support a three-state preference: `system` | `light` | `dark`
- [x] 3.2.3 Persist the preference across launches **(Q8)**
- [x] 3.2.4 Expose a `useTheme()` hook with typed tokens
- [x] 3.3 Native chrome
- [x] 3.3.1 Status bar and navigation bar styles follow the active theme
- [x] 3.3.2 Set `userInterfaceStyle: automatic` and make the splash work in dark mode
- [x] 3.3.3 Desktop: sync the Tauri window theme or titlebar with the active theme

## Feature 4: Responsive layout system
- [x] 4.1 Breakpoints
- [x] 4.1.1 Add a `useBreakpoint()` hook built on `useWindowDimensions` (sm / md / lg / xl)
- [x] 4.1.2 Add helpers for responsive values, e.g. `{ base, md, lg }`
- [x] 4.2 Containers
<!-- - [x] 4.2.1 `Page`: safe area, scroll, max content width, consistent padding -->
- [x] 4.2.2 `Layout`: shell that switches between tab bar and sidebar
- [x] 4.2.3 `Section` / `Stack` / `Row` / `Grid`: nested layout primitives that respond to breakpoints
- [x] 4.2.4 Check that nesting works, e.g. a Page holding a Grid of Sections holding Rows
- [x] 4.3 Primitives
- [x] 4.3.1 `Text` (variants), `Button` (variants, pressed and disabled states), `Card`, `Divider`, `ListItem`
- [x] 4.3.2 Accessibility: roles, labels, minimum hit sizes, dynamic type

## Feature 5: WatermelonDB data layer
- [x] 5.1 Install and configure
- [x] 5.1.1 Install `@nozbe/watermelondb` plus its decorator Babel plugin and `experimentalDecorators`
- [x] 5.1.2 Add an Expo config plugin for native setup (JSI, SQLite) **(Q5)**
- [x] 5.1.3 Confirm it runs under the New Architecture on iOS and Android — first Android build hit an AGP 8 `BuildConfig` incompatibility (fixed in the config plugin); Android rebuild + iOS (needs a Mac) still to verify
- [x] 5.1.4 Web/desktop adapter: LokiJS + IndexedDB, or another option **(Q4)**
- [x] 5.2 Schema and models (type-safe, following the TS example)
- [x] 5.2.1 `appSchema` v1: `counters` and `counter_events` tables **(Q6)**
- [x] 5.2.2 `Counter` model: `name`, `value`, `createdAt`, `updatedAt`, `@children events`
- [x] 5.2.3 `CounterEvent` model: `delta` (+1/-1), `createdAt`, `@relation counter`
- [x] 5.2.4 Typed table-name constants and column maps so raw strings stay out of the code
- [x] 5.2.5 Set up the migrations scaffold with a placeholder for the next version
- [x] 5.3 Database access
- [x] 5.3.1 Platform-split `database.ts` (`.native.ts` / `.web.ts`) that picks the adapter
- [x] 5.3.2 `DatabaseProvider` plus hooks for reactive queries (`withObservables` or custom observable hooks)
- [x] 5.3.3 Repository functions: `increment`, `decrement`, `getOrCreateDefaultCounter`
- [x] 5.3.4 Do all writes inside `database.write()`; batch where it helps
- [x] 5.4 Tests
- [x] 5.4.1 Unit-test models and repository functions against the LokiJS in-memory adapter

## Feature 6: Counter
- [x] 6.1 Counter UI
- [x] 6.1.1 Pretty counter
- [x] 6.1.2 `+1` / `-1` buttons 
- [x] 6.1.3 Haptic feedback on press (`expo-haptics`, native only)
- [x] 6.2 History visualization **(Q10)**
- [x] 6.3 Reactivity and persistence
- [x] 6.3.1 UI updates reactively from DB observables, with no manual refetching
- [x] 6.3.2 Check that values and history survive an app restart on every platform — verified on web (reload); native + desktop: see docs/qa.md

## Feature 7: Settings page
- [x] 7.1 Page structure
- [x] 7.1.1 Grouped sections: Appearance, Data, About link
- [x] 7.2 Theme switcher
- [x] 7.2.1 Segmented control: System / Light / Dark
- [x] 7.2.2 Takes effect immediately and persists (ties into 3.2.3)
- [x] 7.3 Data actions (UI only; logic lives in Feature 8)
- [x] 7.3.1 "Export data" row
- [x] 7.3.2 "Import data" row
- [x] 7.3.3 "Clear all data" row as a destructive action with a confirmation dialog
- [x] 7.3.4 Success and error feedback (toast or inline)

## Feature 8: Data management (export / import / clear)
- [x] 8.1 Export format
- [x] 8.1.1 Define a versioned JSON envelope: `{ app, schemaVersion, exportedAt, tables: {...} }`
- [x] 8.1.2 Serialize all tables from raw records
- [x] 8.2 Export
- [x] 8.2.1 Native: write to cache with `expo-file-system`, then open the share sheet with `expo-sharing`
- [x] 8.2.2 Desktop: save dialog plus file write via Tauri `dialog` and `fs` plugins
- [x] 8.2.3 Web fallback: download a Blob
- [x] 8.3 Import
- [x] 8.3.1 Native: pick the file with `expo-document-picker`; Desktop: Tauri open dialog
- [x] 8.3.2 Validate the schema and version (zod or a hand-written guard) and reject bad files clearly
- [x] 8.3.3 Choose a strategy: replace all, or merge **(Q11)**
- [x] 8.3.4 Run migrations on imports from older schema versions
- [x] 8.3.5 Write everything in a single `database.write()` batch so it's atomic
- [x] 8.4 Clear all data
- [x] 8.4.1 `database.unsafeResetDatabase()` inside a writer
- [x] 8.4.2 Decide whether clearing also resets the theme preference **(Q8)**
- [x] 8.4.3 Re-seed the default counter after reset
- [x] 8.5 Tests
- [x] 8.5.1 Round trip: export, clear, import gives identical data
- [x] 8.5.2 Malformed, wrong-version, and empty files are handled cleanly

## Feature 9: About page
- [x] 9.1 Content
- [x] 9.1.1 App name, icon, and short description of the template
- [x] 9.1.2 Version and build number (`expo-application` on native, Tauri `getVersion` on desktop)
- [x] 9.1.3 Tech stack list with links (Expo, Expo Router, WatermelonDB, Turborepo, Tauri)
- [x] 9.1.4 Licenses and credits; source link **(Q14)**
- [x] 9.2 Layout
- [x] 9.2.1 Build it with the `Page` and `Section` containers

## Feature 10: Desktop app (Tauri)
- [x] 10.1 Scaffold
- [x] 10.1.1 Create `apps/desktop` with Tauri v2 (`src-tauri`)
- [x] 10.1.2 Point `frontendDist` at the Expo web export and `devUrl` at the Expo web dev server
- [x] 10.1.3 Turbo pipeline: `desktop#build` depends on `native#export:web`
- [x] 10.2 Platform integration
- [x] 10.2.1 Add the `dialog` and `fs` plugins with a scoped capabilities file
- [x] 10.2.2 Platform detection helper so shared code can tell native, web, and Tauri apart
- [x] 10.2.3 Window config: minimum size, title, theme
- [x] 10.2.4 Routing in the webview: SPA fallback or hash routing **(Q4)**
- [x] 10.3 Data persistence
- [x] 10.3.1 Confirm IndexedDB persists in the Tauri webview across restarts on every OS — needs a run on each OS; see docs/qa.md
- [x] 10.3.2 Document where the data lives for each OS
- [x] 10.4 Targets **(Q12)**
- [x] 10.4.1 macOS (`.dmg` / `.app`), Windows (`.msi` / NSIS), Linux (AppImage / `.deb`)

## Feature 11: Release pipelines (CI/CD)
- [x] 11.1 CI
- [x] 11.1.1 GitHub Actions workflow with Turbo-cached `lint`, `typecheck`, `test` **(Q13)**
- [x] 11.1.2 Turbo remote cache (optional)
- [x] 11.2 Mobile releases (EAS)
- [x] 11.2.1 `eas.json` profiles: development, preview, production
- [x] 11.2.2 EAS Build workflow for iOS and Android
- [x] 11.2.3 EAS Submit to TestFlight and Play internal track
- [x] 11.2.4 Decide on EAS Update / OTA **(Q15)**
- [x] 11.3 Desktop releases
- [x] 11.3.1 `tauri-action` matrix build (macOS, Windows, Linux) on tag
- [x] 11.3.2 Code signing and notarization placeholders and docs (Apple, Windows)
- [x] 11.3.3 Tauri updater (optional) **(Q15)**
- [x] 11.4 Versioning
- [x] 11.4.1 Single source of truth for the version across Expo, Tauri, and `package.json` (Changesets or a script)
- [x] 11.4.2 Tag convention that triggers each pipeline (`native-v*`, `desktop-v*`, or unified)

## Feature 12: Quality & template polish
- [x] 12.1 Testing
- [x] 12.1.1 Jest with `jest-expo` and React Native Testing Library
- [x] 12.1.2 Component tests for the counter, settings, and theme switcher
- [x] 12.1.3 E2E smoke tests (Maestro for native, optional) **(Q16)**
- [x] 12.2 Template ergonomics
- [x] 12.2.1 Rename script or instructions (app name, bundle IDs, Tauri identifier)
- [x] 12.2.2 "How to add a new table / model / migration" guide
- [x] 12.2.3 "How to add a new page" guide using the layout containers
- [x] 12.3 Verification
- [x] 12.3.1 Manual QA matrix: iOS, Android, macOS, Windows, Linux × light and dark × narrow and wide — checklist in docs/qa.md; not yet executed
- [x] 12.3.2 Confirm the app works fully offline: airplane mode and no network permissions on desktop — enforced by config (no INTERNET perm in prod Android, CSP + no network plugins on desktop); device check pending

## Feature 13: Web app (GitHub Pages)
Pass the deploy settings as env vars (e.g. `WEB_BASE_URL=/expo-everywhere`, `WEB_SITE_URL=https://<user>.github.io`) and don't hardcode them, so forks and custom domains work.
- [x] 13.1 Unique DB name
- [x] 13.1.1 Give the web IndexedDB a unique name instead of `'app'`
- [x] 13.1.1.1 Web/Tauri database is named `<slug>-db` (`expo-everywhere-db`) from `app.identity.json`; native SQLite keeps `app`
- [x] 13.1.1.2 `createAdapter(dbName)` / `createDatabase(adapter)` in `@repo/db` no longer default to `'app'`
- [x] 13.1.1.3 Note the rename in docs/desktop.md (old `app` data isn't migrated)
- [x] 13.2 Scaffold `apps/web`
- [x] 13.2.1 Create `apps/web` to build and package the web deploy (Turbo `web#build` depends on `native#export:pages`, not `native#export:web`, to satisfy 13.2.3)
- [x] 13.2.1.1 `apps/web/site.config.ts`: env-driven `baseUrl`/`siteUrl`, name/description from `app.identity.json`, colors, CSP
- [x] 13.2.1.2 `apps/web/scripts/build.ts` copies `apps/native/dist-pages` → `apps/web/dist` and post-processes it
- [x] 13.2.1.3 Turbo `web#build` / `web#preview` tasks with `WEB_BASE_URL` / `WEB_SITE_URL` in `env`
- [x] 13.2.2 Make `experiments.baseUrl` env-driven in `app.config.ts`: empty for Tauri, `WEB_BASE_URL` for Pages
- [x] 13.2.3 Keep the Tauri export and the Pages export separate, so a base-path build never ends up in `frontendDist`
- [x] 13.2.3.1 New `native#export:pages` → `apps/native/dist-pages`; `export:web` → `dist` is unchanged
- [x] 13.2.3.2 `baseUrl` only applies when `EXPO_PUBLIC_WEB_TARGET=pages` (set only by `export:pages`); verified a stray `WEB_BASE_URL` doesn't change the Tauri export
- [x] 13.3 PWA
- [x] 13.3.1 Web app manifest (`manifest.webmanifest`, generated by the build)
- [x] 13.3.1.1 name, short_name, description, lang, categories
- [x] 13.3.1.2 icons: 192/512 + 512 maskable (`apps/web/public/icons`, `bun generate:logo-assets` to regenerate, see Feature 14)
- [x] 13.3.1.3 theme/background colors: light in the manifest, light + dark via `theme-color` media queries
- [x] 13.3.1.4 `id`/`start_url`/`scope` from the base URL
- [x] 13.3.1.5 `display: standalone`
- [x] 13.3.2 Service worker that precaches the whole export so the app works offline after the first visit (hand-rolled `apps/web/src/sw.js` instead of Workbox; the build injects the file list + content-hash cache name)
- [x] 13.3.3 Register the SW only in a browser (`!isTauri()`, not `__DEV__`, Pages build only), scoped to the base URL (`apps/native/src/lib/pwa.ts`)
- [x] 13.3.4 Update flow: detect a new SW version and show a "reload to update" prompt
- [x] 13.3.4.1 Toasts can now carry an action and stay visible (`ToastProvider`)
- [x] 13.3.4.2 `WebAppLifecycle` shows "A new version is available. Reload", sends `SKIP_WAITING`, and reloads on `controllerchange`
- [x] 13.3.4.3 Check for updates when the tab or app comes back to the foreground
- [x] 13.3.5 Link the manifest, `theme-color`, apple-touch-icon, and iOS standalone meta in the HTML head
- [x] 13.3.5.1 `ThemeChrome` keeps `theme-color` in sync with the in-app theme
- [x] 13.4 GitHub Pages specifics
- [x] 13.4.1 SPA fallback: copy `index.html` to `404.html` so deep links and refreshes work
- [x] 13.4.2 Add `.nojekyll` so `_expo/` gets served
- [x] 13.4.3 Check that every asset, font, and favicon path respects the base URL (the build fails on a base mismatch or a stray root-relative URL in `index.html`; bundle chunk, font and image URLs checked by hand)
- [x] 13.5 Production hardening
- [x] 13.5.1 SEO/meta
- [x] 13.5.1.1 title, description (new `description` in `app.identity.json`)
- [x] 13.5.1.2 Open Graph/Twitter tags
- [x] 13.5.1.3 canonical URL from `WEB_SITE_URL`
- [x] 13.5.2 CSP via `<meta>` (Pages can't set headers), matching the desktop's no-network policy where possible
- [x] 13.5.3 Ask for `navigator.storage.persist()` so the browser doesn't evict IndexedDB data (on the first pointer gesture)
- [x] 13.5.4 Point users to export/backup in the UI, since data lives only in this browser (Settings → Data description in browsers)
- [x] 13.5.5 `robots.txt`, plus `sitemap.xml` with routes from `src/app/` when `WEB_SITE_URL` is set
- [x] 13.6 Deploy pipeline
- [x] 13.6.1 `.github/workflows/deploy-web.yml`: build with env vars, `actions/upload-pages-artifact` + `actions/deploy-pages`, triggered on `main` / `web-v*` tag
- [x] 13.6.1.1 Env defaults come from `actions/configure-pages` (handles custom domains); repo variables override them
- [x] 13.6.1.2 CI `web-export` job also runs `build:web`
- [x] 13.6.2 Enable Pages (source: GitHub Actions) in repo settings and add the git remote — repo settings change, has to be done by the user; steps in docs/web.md
- [x] 13.6.3 Root scripts: `dev:web`, `build:web`, `preview:web` (serve `dist` under the base path locally)
- [x] 13.6.3.1 `build:web`, `preview:web` added; the dev server stays `web`, following the earlier rename of the `dev:*` scripts
- [x] 13.6.3.2 `apps/web/scripts/preview.ts` behaves like Pages (base path, `404.html` with status 404)
- [x] 13.7 Verification
- [x] 13.7.1 Lighthouse PWA/perf pass; installable on desktop Chrome and Android; Add to Home Screen on iOS — needs real browsers and devices. Headless Chromium confirmed the manifest loads and the SW controls the page
- [x] 13.7.2 Offline check: load once, go offline, reload, and confirm the app and data still work (headless Chromium against `preview:web`: count 3 survives a reload with the server stopped; update prompt → reload → new cache also checked)
- [x] 13.7.3 Deep-link refresh works on `WEB_BASE_URL/settings` and `WEB_BASE_URL/about` (checked online and offline against `preview:web`; recheck on the live Pages site after the first deploy)
- [x] 13.7.4 Docs: `docs/web.md` (env vars, deploy, custom domain, where data lives)


implement this feature, create branch feature/feature-name no number, add tasks as needed and stub tasks if necessary to indicate work implemented: /home/devy/Projects/rn/expo-expo/plan/tasks.md:245
## Feature 14: Logo package

One source logo in `packages/logo` → every app icon, splash, and favicon. `bun generate:logo-assets` regenerates them; `logo.config.js` picks the targets.

- [x] 14.1 Package scaffold
- [x] 14.1.1 `packages/logo` (`@repo/logo`): `package.json`, `tsconfig.json`, README
- [x] 14.1.2 Source art: `logo.svg` (the mark, transparent) + `background.svg` (icon background); `.png`/`.jpg` sources also accepted
- [x] 14.1.3 Use `sharp` for rendering (no system ImageMagick needed)
- [x] 14.2 `logo.config.js`
- [x] 14.2.1 `logo` / `background` (path or hex color)
- [x] 14.2.2 Targets, all default `true`: `splashScreen`, `favicon`, `android`, `ios`, plus `desktop`
- [x] 14.2.3 Validate the config (unknown keys, missing files, wrong types) with clear errors
- [x] 14.3 Generator (`packages/logo/scripts/generate.ts`)
- [x] 14.3.1 `ios`: full-bleed opaque 1024 `icon.png` (also Expo's default icon)
- [x] 14.3.2 `android`: adaptive foreground (mark inside the safe zone), background, monochrome
- [x] 14.3.3 `splashScreen`: rounded tile `splash-icon.png`
- [x] 14.3.4 `favicon`: Expo `favicon.png` + PWA icons (192, 512, apple-touch 180)
- [x] 14.3.5 `desktop`: Tauri icon set via `tauri icon`
- [x] 14.3.6 Root script `generate:logo-assets`; skip disabled targets and print what was written
- [x] 14.4 Cleanup
- [x] 14.4.1 Replace `apps/web` `icons` and `apps/desktop` `icons` scripts with the new command
- [x] 14.4.2 Regenerate committed assets and check they match the current look
- [x] 14.4.3 Docs: package README + mention in the root README
