import { createAdapter, createDatabase } from '@repo/db';
import { Platform } from 'react-native';

import app from '../../app.identity.json';

/**
 * IndexedDB is shared by everything on an origin, and GitHub Pages serves every
 * project of a user from the same `<user>.github.io` origin. So on web (and the
 * Tauri webview) the database gets a name unique to this app: its slug. Native
 * SQLite files are already sandboxed per app.
 */
const dbName = Platform.OS === 'web' ? `${app.slug}-db` : 'app';

/**
 * The app-wide database instance. `@repo/db` picks the adapter per platform:
 * SQLite (+JSI) on iOS/Android via `adapter.native.ts`, LokiJS + IndexedDB on
 * web and in the Tauri desktop app via `adapter.ts`.
 */
/**
 * Dev fast-refresh re-evaluates this module, which would open a second
 * connection to the same IndexedDB while the first is still open (LokiJS then
 * tries to delete/recreate the database and is "blocked"). Keep a single
 * instance on `globalThis` so reloads reuse it and never touch the data.
 */
const globalWithDb = globalThis as typeof globalThis & {
  __appDatabase?: ReturnType<typeof createDatabase>;
};

export const database = (globalWithDb.__appDatabase ??= createDatabase(
  createAdapter(dbName),
));
