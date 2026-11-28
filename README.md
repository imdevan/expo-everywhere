# Expo Expo

A fully offline app template for **iOS, Android and desktop** from one codebase.

- **Expo SDK 58** (React Native 0.88, New Architecture, React Compiler) + **Expo Router** with typed routes
- **WatermelonDB** for reactive, type-safe on-device storage (SQLite + JSI on mobile, IndexedDB on desktop/web)
- **Tauri v2** desktop app (macOS, Windows, Linux) that wraps the Expo web build
- **Turborepo** + **Bun** workspaces, **Biome** for lint/format
- Light / dark / system theme, responsive layout (tab bar ↔ sidebar), settings with export / import / clear data

The demo app is a counter with a git-style activity graph. Every press is saved to the database.

## Prerequisites

| For | You need |
| --- | --- |
| Everything | [Bun](https://bun.sh) ≥ 1.3, Node ≥ 22 |
| iOS | macOS + Xcode 16+ (and CocoaPods) |
| Android | Android Studio / Android SDK, JDK 17 |
| Desktop | [Rust toolchain](https://rustup.rs) + [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS |

WatermelonDB uses native code, so the mobile app runs in a **development build**, not Expo Go.

## Get started

```sh
bun install

bun run dev:ios        # build + run the iOS dev client
bun run dev:android    # build + run the Android dev client
bun run dev:web        # Expo web dev server
bun run dev:desktop    # Tauri window pointed at the Expo web dev server
```

Other commands:

```sh
bun run check          # lint + typecheck + test (Turbo-cached)
bun run build:desktop  # export web bundle, then build installers for this OS
bun run version:set 1.2.0
bun run rename --name "My App" --id com.acme.myapp
```

## Layout

```
apps/
  native/     Expo app (iOS, Android, web). Routes in src/app/
  desktop/    Tauri v2 shell; embeds apps/native/dist
packages/
  db/         WatermelonDB schema, models, migrations, repository, backup/import
  ui/         Theme tokens + provider, layout containers, primitives
  tsconfig/   Shared strict TS configs
  lint-config/ Shared Biome config
```

## Guides

- [Add a page](docs/adding-a-page.md)
- [Add a table, model or migration](docs/adding-a-table.md)
- [Releasing (EAS + Tauri) and versioning](docs/releasing.md)
- [Desktop notes: where data lives, routing, permissions](docs/desktop.md)
- [Manual QA checklist](docs/qa.md)
- [Design decisions](plan/exploration.md)

## License

MIT
