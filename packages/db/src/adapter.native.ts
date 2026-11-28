import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import type { DatabaseAdapter } from '@nozbe/watermelondb/adapters/type';

import { migrations } from './migrations';
import { schema } from './schema';

/** iOS / Android: SQLite with JSI for synchronous, fast native access. */
export function createAdapter(dbName = 'app'): DatabaseAdapter {
  return new SQLiteAdapter({
    dbName,
    schema,
    migrations,
    jsi: true,
    onSetUpError: (error) => {
      // The database failed to open (corruption, failed migration, etc.).
      // A production app might offer to reset the database here.
      console.error('[db] setup failed', error);
    },
  });
}
