import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import type { DatabaseAdapter } from '@nozbe/watermelondb/adapters/type';

import { migrations } from './migrations';
import { schema } from './schema';

/**
 * Web / Tauri desktop: LokiJS persisted to IndexedDB.
 * In environments without IndexedDB (Node tests) it falls back to in-memory.
 */
export function createAdapter(dbName: string): DatabaseAdapter {
  const hasIndexedDB = typeof globalThis.indexedDB !== 'undefined';
  return new LokiJSAdapter({
    dbName,
    schema,
    migrations,
    useWebWorker: false,
    useIncrementalIndexedDB: hasIndexedDB,
    extraLokiOptions: hasIndexedDB ? undefined : { autosave: false },
    onSetUpError: (error) => {
      console.error('[db] setup failed', error);
    },
  });
}
