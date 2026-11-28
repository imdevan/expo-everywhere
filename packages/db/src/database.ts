import { Database } from '@nozbe/watermelondb';
import type { DatabaseAdapter } from '@nozbe/watermelondb/adapters/type';

import { createAdapter } from './adapter';
import { modelClasses } from './models';

export function createDatabase(adapter: DatabaseAdapter = createAdapter()): Database {
  return new Database({ adapter, modelClasses });
}
