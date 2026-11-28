import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import logger from '@nozbe/watermelondb/utils/common/logger';

import { createDatabase } from './database';
import { migrations } from './migrations';
import { schema } from './schema';

// Keep test output readable.
logger.silence();

let n = 0;

/** Fresh in-memory database per test. */
export function makeTestDatabase() {
  const adapter = new LokiJSAdapter({
    dbName: `test-${n++}`,
    schema,
    migrations,
    useWebWorker: false,
    useIncrementalIndexedDB: false,
    extraLokiOptions: { autosave: false },
  });
  return createDatabase(adapter);
}
