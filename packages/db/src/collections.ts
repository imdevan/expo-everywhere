import type { Collection, Database } from '@nozbe/watermelondb';

import type { Counter, CounterEvent } from './models';
import { Tables } from './schema';

/** Typed collection accessors, so call sites never touch raw table strings. */
export const counters = (db: Database): Collection<Counter> => db.get<Counter>(Tables.counters);
export const counterEvents = (db: Database): Collection<CounterEvent> =>
  db.get<CounterEvent>(Tables.counterEvents);
