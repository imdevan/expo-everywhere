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
export const database = createDatabase(createAdapter(dbName));
