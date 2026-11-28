import { type Database, Q } from '@nozbe/watermelondb';
import type { Observable } from 'rxjs';

import { counterEvents, counters } from './collections';
import type { Counter, CounterDelta, CounterEvent } from './models';
import { Columns } from './schema';

export const DEFAULT_COUNTER_ID = 'default';
export const DEFAULT_COUNTER_NAME = 'Counter';

/** Returns the default counter, creating it on first launch. */
export async function getOrCreateDefaultCounter(db: Database): Promise<Counter> {
  const existing = await counters(db).query(Q.where('id', DEFAULT_COUNTER_ID)).fetch();
  if (existing[0]) return existing[0];

  return db.write(async () => {
    // Re-check inside the writer in case of a concurrent create.
    const again = await counters(db).query(Q.where('id', DEFAULT_COUNTER_ID)).fetch();
    if (again[0]) return again[0];
    return counters(db).create((c) => {
      c._raw.id = DEFAULT_COUNTER_ID;
      c.name = DEFAULT_COUNTER_NAME;
      c.value = 0;
    });
  }, 'getOrCreateDefaultCounter');
}

/** Applies a +1 / -1 change and records it as an event, atomically. */
export async function applyDelta(db: Database, counter: Counter, delta: CounterDelta) {
  await db.write(async () => {
    await db.batch(
      counter.prepareUpdate((c) => {
        c.value += delta;
      }),
      counterEvents(db).prepareCreate((e) => {
        e.counter.set(counter);
        e.delta = delta;
      }),
    );
  }, 'applyDelta');
}

export const increment = (db: Database, counter: Counter) => applyDelta(db, counter, 1);
export const decrement = (db: Database, counter: Counter) => applyDelta(db, counter, -1);

/** Reactive stream of a counter's events since `since`. */
export function observeEventsSince(
  db: Database,
  counterId: string,
  since: Date,
): Observable<CounterEvent[]> {
  return counterEvents(db)
    .query(
      Q.where(Columns.counterEvents.counterId, counterId),
      Q.where(Columns.counterEvents.createdAt, Q.gte(since.getTime())),
    )
    .observe();
}

/** Local-time `YYYY-MM-DD` key. */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Number of presses per local day. */
export function activityByDay(events: readonly CounterEvent[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const e of events) {
    const key = dayKey(e.createdAt);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}
