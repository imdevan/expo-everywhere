import { createDatabase } from '@repo/db';

/**
 * The app-wide database instance. `@repo/db` picks the adapter per platform:
 * SQLite (+JSI) on iOS/Android via `adapter.native.ts`, LokiJS + IndexedDB on
 * web and in the Tauri desktop app via `adapter.ts`.
 */
export const database = createDatabase();
