# Exploration & decisions

Answers to the open questions referenced from `tasks.md`. Each records the decision and why, so the template can be adjusted knowingly.

**Q1: Package manager / workspaces.** Bun workspaces with `linker = "hoisted"` (`bunfig.toml`). Bun is fast and the task list already uses `bun create expo`. Hoisting gives Metro and React Native the flat `node_modules` they expect; Expo's Metro config auto-detects the monorepo (no manual `watchFolders`).

**Q2: Lint / format.** Biome 2 (one fast tool for both), shared from `packages/lint-config`. No ESLint/Prettier, so no plugin sprawl.

**Q3: Styling.** Plain `StyleSheet` + typed tokens from `useTheme()` (`packages/ui`). Zero extra runtime or Babel config, works identically on native/web/desktop, easy to swap later for NativeWind/Unistyles.

**Q4: Web/desktop storage + routing.** WatermelonDB LokiJS adapter with incremental IndexedDB (the officially supported web path). Expo web `output: "single"` SPA; Tauri serves `index.html` for unknown paths, so normal history routing works without hash URLs.

**Q5: Native WatermelonDB setup.** A small local config plugin (`apps/native/plugins/withWatermelonDB.js`) instead of a third-party one: it adds the `simdjson` pod on iOS and, opt-in, links WatermelonDB's `android-jsi` module + package on Android. If JSI isn't available at runtime WatermelonDB falls back to the async bridge. WatermelonDB is flagged "untested on New Architecture" by React Native Directory; it runs through RN's legacy-module interop layer. That's an accepted risk, so it's excluded from `expo-doctor`'s directory check (`apps/native/package.json`). Re-check when upgrading.

**Q6: Tables.** `counters` (current value; supports several counters later) and `counter_events` (one row per ±1, timestamped). The events power the activity graph and stats; the stored value keeps reads O(1).

**Q7: Navigation shell.** One headless Expo Router `Tabs` navigator rendered as a bottom tab bar below 640 px and a sidebar above. A single navigator means resizing a desktop window or rotating a tablet keeps screen state.

**Q8: Theme persistence / clear.** Stored in WatermelonDB's built-in `localStorage` (no extra dependency, included in the same on-device store). "Clear all data" wipes user data but **keeps** the theme. It's a device preference, not content.

**Q10: History visualization.** A git-style contribution heatmap (presses per day, up to 53 weeks, auto-fits the width) plus Today / Last 7 days / Active days tiles.

**Q11: Import strategy.** Replace-all, in one atomic batch. Predictable ("restore this backup"), and merging counters with conflicting values has no obvious right answer. Records with matching ids are updated in place.

**Q12: Desktop targets.** macOS (Apple Silicon + Intel), Windows (MSI + NSIS), Linux (AppImage, deb, rpm). Tauri's `targets: "all"`.

**Q13: CI.** GitHub Actions: Turbo-cached lint/typecheck/test, plus a job that exports the web bundle and `cargo check`s the desktop app. Optional Turbo remote cache through `TURBO_TOKEN`/`TURBO_TEAM`.

**Q14: License / source link.** MIT. The About page links to a placeholder repo URL (`SOURCE_URL` in `about.tsx`).

**Q15: OTA / auto-update.** Not included. The app is fully offline and ships no INTERNET permission in production. `docs/releasing.md` explains how to add EAS Update or the Tauri updater.

**Q16: E2E.** Optional Maestro flows in `apps/native/e2e/` (counter persistence across restart; settings). Not wired into CI because they need a simulator/emulator build.
