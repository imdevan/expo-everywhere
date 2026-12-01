# Desktop (Tauri)

The desktop app is a Tauri v2 shell around the Expo **web** build (`apps/native/dist`). The same React code runs everywhere; `apps/native/src/lib/platform.ts` tells native, web and Tauri apart (`platformKind()`, `isTauri()`).

## Dev and build

- `bun run dev:desktop`: Tauri starts `expo start --web --port 8081` and opens a window on it with hot reload.
- `bun run build:desktop`: Turbo runs `native#export:web` (cached), then `tauri build`.

## Routing

Expo exports a single-page app (`web.output: "single"`). Tauri serves `index.html` for unknown paths, so client-side routes like `/settings` survive reloads. No hash routing needed.

## Storage

WatermelonDB uses the LokiJS adapter with incremental IndexedDB persistence in the webview. Data lives in the webview's profile directory, keyed by the bundle identifier (`com.example.expoeverywhere` by default):

| OS | Location |
| --- | --- |
| macOS | `~/Library/WebKit/com.example.expoeverywhere/WebsiteData/IndexedDB/` |
| Windows | `%LOCALAPPDATA%\com.example.expoeverywhere\EBWebView\Default\IndexedDB\` |
| Linux | `~/.local/share/com.example.expoeverywhere/` (WebKitGTK `indexeddb/` folder) |

Changing the identifier (`bun run rename`) starts with an empty database. Export a backup first.

Inside that profile the IndexedDB database is named `<slug>-db` (`expo-everywhere-db`), set in `apps/native/src/db/database.ts`. It used to be `app`; data saved under the old name isn't migrated, so export and re-import it if you need it.

The theme preference is stored in the same database (WatermelonDB `localStorage`), so there is one place to back up or clear.

## Permissions and offline

`src-tauri/capabilities/default.json` grants only:

- core defaults + `set-theme` (to match the titlebar to the app theme)
- `dialog:allow-open`, `dialog:allow-save` (import/export)
- `fs:allow-read-text-file`, `fs:allow-write-text-file`. No paths are pre-allowed; files the user picks in a dialog are added to the scope automatically.

There is no HTTP, shell or updater plugin, and the production CSP (`tauri.conf.json`) only allows `'self'` and IPC, so the app cannot make network requests.
