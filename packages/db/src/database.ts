import { Database } from '@nozbe/watermelondb';
import type { DatabaseAdapter } from '@nozbe/watermelondb/adapters/type';

import { modelClasses } from './models';

/** Build a database on an adapter from `createAdapter(name)` (or a test adapter). */
export function createDatabase(adapter: DatabaseAdapter): Database {
  return new Database({ adapter, modelClasses });
}
