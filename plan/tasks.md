# Tasks

Breakdown of `plan/simple.md`. Open questions and design discussion live in `plan/exploration.md` — items marked **(Q#)** depend on an answer there.

## Feature 1: Monorepo foundation (Turborepo)
- [ ] 1.1 Initialize the workspace
- [ ] 1.1.1 Choose and configure the package manager and workspaces **(Q1)**
- [ ] 1.1.2 Create root `package.json`, `turbo.json`, `.gitignore`, `.nvmrc` / engines pin
- [ ] 1.1.4 `git init` and make the initial commit
- [ ] 1.1.3 Lay out the folder structure: `apps/native`, `apps/desktop`, `packages/*`
- [ ] 1.2 Shared tooling packages
- [ ] 1.2.1 `packages/tsconfig`: base, react-native, and web configs with `strict` on
- [ ] 1.2.2 `packages/lint-config`: lint and format setup **(Q2)**
- [ ] 1.2.3 Wire up `lint`, `typecheck`, `test`, `build` pipelines in `turbo.json` with caching
- [ ] 1.3 Shared app packages
- [ ] 1.3.1 `packages/db`: WatermelonDB schema, models, migrations, and adapters (see Feature 5)
- [ ] 1.3.2 `packages/ui`: theme tokens, primitives, layout containers (see Features 3–4)
- [ ] 1.3.3 Make sure Metro resolves workspace packages (watchFolders, `nodeModulesPaths`, symlinks)
- [ ] 1.4 Developer experience
- [ ] 1.4.1 Root scripts: `dev:ios`, `dev:android`, `dev:web`, `dev:desktop`
- [ ] 1.4.2 Write a SIMPLE README with prerequisites (Xcode, Android SDK, Rust toolchain) and how to get started

## Feature 2: Expo app scaffold & routing
- [ ] 2.1 Create the Expo app 'bun create expo'
- [ ] 2.1.1 Scaffold `apps/native` on the latest stable Expo SDK with TypeScript
- [ ] 2.1.2 Confirm the New Architecture is on, plus React Compiler if the SDK supports it
- [ ] 2.1.3 Set up development builds (`expo-dev-client`), because WatermelonDB won't run in Expo Go
- [ ] 2.1.4 Configure `app.config.ts`: name, slug, bundle IDs, scheme, icons, splash
- [ ] 2.2 Expo Router structure
- [ ] 2.2.1 Root `_layout.tsx` with providers: theme, database, safe area, gesture handler
- [ ] 2.2.2 Routes: `index` (counter), `settings`, `about`
- [ ] 2.2.3 Navigation shell: tabs on narrow screens, sidebar on wide screens **(Q7)**
- [ ] 2.2.4 Turn on typed routes
- [ ] 2.2.5 Add a not-found route (`+not-found.tsx`) and an error boundary
- [ ] 2.3 Web target (needed for Tauri)
- [ ] 2.3.1 Enable the web platform (`react-native-web`, Metro web bundler)
- [ ] 2.3.2 Configure static/SPA output for `expo export -p web` so Tauri can load it **(Q4)**

## Feature 3: Theming (light / dark / system)
- [ ] 3.1 Theme tokens
- [ ] 3.1.1 Define the color palette for light and dark, including the git-style heatmap scale
- [ ] 3.1.2 Define spacing, radius, typography, and breakpoint tokens
- [ ] 3.1.3 Choose the styling approach **(Q3)**
- [ ] 3.2 Theme provider
- [ ] 3.2.1 Track system scheme with `useColorScheme` / `Appearance`
- [ ] 3.2.2 Support a three-state preference: `system` | `light` | `dark`
- [ ] 3.2.3 Persist the preference across launches **(Q8)**
- [ ] 3.2.4 Expose a `useTheme()` hook with typed tokens
- [ ] 3.3 Native chrome
- [ ] 3.3.1 Status bar and navigation bar styles follow the active theme
- [ ] 3.3.2 Set `userInterfaceStyle: automatic` and make the splash work in dark mode
- [ ] 3.3.3 Desktop: sync the Tauri window theme or titlebar with the active theme

## Feature 4: Responsive layout system
- [ ] 4.1 Breakpoints
- [ ] 4.1.1 Add a `useBreakpoint()` hook built on `useWindowDimensions` (sm / md / lg / xl)
- [ ] 4.1.2 Add helpers for responsive values, e.g. `{ base, md, lg }`
- [ ] 4.2 Containers
- [ ] 4.2.1 `Page`: safe area, scroll, max content width, consistent padding
- [ ] 4.2.2 `Layout`: shell that switches between tab bar and sidebar
- [ ] 4.2.3 `Section` / `Stack` / `Row` / `Grid`: nested layout primitives that respond to breakpoints
- [ ] 4.2.4 Check that nesting works, e.g. a Page holding a Grid of Sections holding Rows
- [ ] 4.3 Primitives
- [ ] 4.3.1 `Text` (variants), `Button` (variants, pressed and disabled states), `Card`, `Divider`, `ListItem`
- [ ] 4.3.2 Accessibility: roles, labels, minimum hit sizes, dynamic type

## Feature 5: WatermelonDB data layer
- [ ] 5.1 Install and configure
- [ ] 5.1.1 Install `@nozbe/watermelondb` plus its decorator Babel plugin and `experimentalDecorators`
- [ ] 5.1.2 Add an Expo config plugin for native setup (JSI, SQLite) **(Q5)**
- [ ] 5.1.3 Confirm it runs under the New Architecture on iOS and Android
- [ ] 5.1.4 Web/desktop adapter: LokiJS + IndexedDB, or another option **(Q4)**
- [ ] 5.2 Schema and models (type-safe, following the TS example)
- [ ] 5.2.1 `appSchema` v1: `counters` and `counter_events` tables **(Q6)**
- [ ] 5.2.2 `Counter` model: `name`, `value`, `createdAt`, `updatedAt`, `@children events`
- [ ] 5.2.3 `CounterEvent` model: `delta` (+1/-1), `createdAt`, `@relation counter`
- [ ] 5.2.4 Typed table-name constants and column maps so raw strings stay out of the code
- [ ] 5.2.5 Set up the migrations scaffold with a placeholder for the next version
- [ ] 5.3 Database access
- [ ] 5.3.1 Platform-split `database.ts` (`.native.ts` / `.web.ts`) that picks the adapter
- [ ] 5.3.2 `DatabaseProvider` plus hooks for reactive queries (`withObservables` or custom observable hooks)
- [ ] 5.3.3 Repository functions: `increment`, `decrement`, `getOrCreateDefaultCounter`
- [ ] 5.3.4 Do all writes inside `database.write()`; batch where it helps
- [ ] 5.4 Tests
- [ ] 5.4.1 Unit-test models and repository functions against the LokiJS in-memory adapter

## Feature 6: Counter
- [ ] 6.1 Counter UI
- [ ] 6.1.1 Pretty counter
- [ ] 6.1.2 `+1` / `-1` buttons 
- [ ] 6.1.3 Haptic feedback on press (`expo-haptics`, native only)
- [ ] 6.2 History visualization **(Q10)**
- [ ] 6.3 Reactivity and persistence
- [ ] 6.3.1 UI updates reactively from DB observables, with no manual refetching
- [ ] 6.3.2 Check that values and history survive an app restart on every platform

## Feature 7: Settings page
- [ ] 7.1 Page structure
- [ ] 7.1.1 Grouped sections: Appearance, Data, About link
- [ ] 7.2 Theme switcher
- [ ] 7.2.1 Segmented control: System / Light / Dark
- [ ] 7.2.2 Takes effect immediately and persists (ties into 3.2.3)
- [ ] 7.3 Data actions (UI only; logic lives in Feature 8)
- [ ] 7.3.1 "Export data" row
- [ ] 7.3.2 "Import data" row
- [ ] 7.3.3 "Clear all data" row as a destructive action with a confirmation dialog
- [ ] 7.3.4 Success and error feedback (toast or inline)

## Feature 8: Data management (export / import / clear)
- [ ] 8.1 Export format
- [ ] 8.1.1 Define a versioned JSON envelope: `{ app, schemaVersion, exportedAt, tables: {...} }`
- [ ] 8.1.2 Serialize all tables from raw records
- [ ] 8.2 Export
- [ ] 8.2.1 Native: write to cache with `expo-file-system`, then open the share sheet with `expo-sharing`
- [ ] 8.2.2 Desktop: save dialog plus file write via Tauri `dialog` and `fs` plugins
- [ ] 8.2.3 Web fallback: download a Blob
- [ ] 8.3 Import
- [ ] 8.3.1 Native: pick the file with `expo-document-picker`; Desktop: Tauri open dialog
- [ ] 8.3.2 Validate the schema and version (zod or a hand-written guard) and reject bad files clearly
- [ ] 8.3.3 Choose a strategy: replace all, or merge **(Q11)**
- [ ] 8.3.4 Run migrations on imports from older schema versions
- [ ] 8.3.5 Write everything in a single `database.write()` batch so it's atomic
- [ ] 8.4 Clear all data
- [ ] 8.4.1 `database.unsafeResetDatabase()` inside a writer
- [ ] 8.4.2 Decide whether clearing also resets the theme preference **(Q8)**
- [ ] 8.4.3 Re-seed the default counter after reset
- [ ] 8.5 Tests
- [ ] 8.5.1 Round trip: export, clear, import gives identical data
- [ ] 8.5.2 Malformed, wrong-version, and empty files are handled cleanly

## Feature 9: About page
- [ ] 9.1 Content
- [ ] 9.1.1 App name, icon, and short description of the template
- [ ] 9.1.2 Version and build number (`expo-application` on native, Tauri `getVersion` on desktop)
- [ ] 9.1.3 Tech stack list with links (Expo, Expo Router, WatermelonDB, Turborepo, Tauri)
- [ ] 9.1.4 Licenses and credits; source link **(Q14)**
- [ ] 9.2 Layout
- [ ] 9.2.1 Build it with the `Page` and `Section` containers

## Feature 10: Desktop app (Tauri)
- [ ] 10.1 Scaffold
- [ ] 10.1.1 Create `apps/desktop` with Tauri v2 (`src-tauri`)
- [ ] 10.1.2 Point `frontendDist` at the Expo web export and `devUrl` at the Expo web dev server
- [ ] 10.1.3 Turbo pipeline: `desktop#build` depends on `native#export:web`
- [ ] 10.2 Platform integration
- [ ] 10.2.1 Add the `dialog` and `fs` plugins with a scoped capabilities file
- [ ] 10.2.2 Platform detection helper so shared code can tell native, web, and Tauri apart
- [ ] 10.2.3 Window config: minimum size, title, theme
- [ ] 10.2.4 Routing in the webview: SPA fallback or hash routing **(Q4)**
- [ ] 10.3 Data persistence
- [ ] 10.3.1 Confirm IndexedDB persists in the Tauri webview across restarts on every OS
- [ ] 10.3.2 Document where the data lives for each OS
- [ ] 10.4 Targets **(Q12)**
- [ ] 10.4.1 macOS (`.dmg` / `.app`), Windows (`.msi` / NSIS), Linux (AppImage / `.deb`)

## Feature 11: Release pipelines (CI/CD)
- [ ] 11.1 CI
- [ ] 11.1.1 GitHub Actions workflow with Turbo-cached `lint`, `typecheck`, `test` **(Q13)**
- [ ] 11.1.2 Turbo remote cache (optional)
- [ ] 11.2 Mobile releases (EAS)
- [ ] 11.2.1 `eas.json` profiles: development, preview, production
- [ ] 11.2.2 EAS Build workflow for iOS and Android
- [ ] 11.2.3 EAS Submit to TestFlight and Play internal track
- [ ] 11.2.4 Decide on EAS Update / OTA **(Q15)**
- [ ] 11.3 Desktop releases
- [ ] 11.3.1 `tauri-action` matrix build (macOS, Windows, Linux) on tag
- [ ] 11.3.2 Code signing and notarization placeholders and docs (Apple, Windows)
- [ ] 11.3.3 Tauri updater (optional) **(Q15)**
- [ ] 11.4 Versioning
- [ ] 11.4.1 Single source of truth for the version across Expo, Tauri, and `package.json` (Changesets or a script)
- [ ] 11.4.2 Tag convention that triggers each pipeline (`native-v*`, `desktop-v*`, or unified)

## Feature 12: Quality & template polish
- [ ] 12.1 Testing
- [ ] 12.1.1 Jest with `jest-expo` and React Native Testing Library
- [ ] 12.1.2 Component tests for the counter, settings, and theme switcher
- [ ] 12.1.3 E2E smoke tests (Maestro for native, optional) **(Q16)**
- [ ] 12.2 Template ergonomics
- [ ] 12.2.1 Rename script or instructions (app name, bundle IDs, Tauri identifier)
- [ ] 12.2.2 "How to add a new table / model / migration" guide
- [ ] 12.2.3 "How to add a new page" guide using the layout containers
- [ ] 12.3 Verification
- [ ] 12.3.1 Manual QA matrix: iOS, Android, macOS, Windows, Linux × light and dark × narrow and wide
- [ ] 12.3.2 Confirm the app works fully offline: airplane mode and no network permissions on desktop
