import {
  type Counter,
  type CounterEvent,
  counters,
  DEFAULT_COUNTER_ID,
  decrement,
  increment,
  observeEventsSince,
} from '@repo/db';
import { useDatabase, useObservable } from '@repo/db/react';
import { useMemo } from 'react';
import { map } from 'rxjs';

interface CounterSnapshot {
  counter: Counter;
  value: number;
  updatedAt: Date;
}

/**
 * Reactive view of the default counter. WatermelonDB re-emits the same
 * record instance on change, so we map it to a fresh snapshot object
 * to make React re-render.
 */
export function useDefaultCounter() {
  const db = useDatabase();
  const snapshot = useObservable<CounterSnapshot | null>(
    () =>
      counters(db)
        .findAndObserve(DEFAULT_COUNTER_ID)
        .pipe(map((c) => ({ counter: c, value: c.value, updatedAt: c.updatedAt }))),
    null,
    [db],
  );

  const actions = useMemo(
    () => ({
      increment: () => (snapshot ? increment(db, snapshot.counter) : Promise.resolve()),
      decrement: () => (snapshot ? decrement(db, snapshot.counter) : Promise.resolve()),
    }),
    [db, snapshot],
  );

  return { snapshot, ...actions };
}

/** Start of the local day `days` ago. */
export function startOfDayAgo(days: number, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - days);
  return d;
}

/** Reactive list of a counter's events since a date. */
export function useEventsSince(counterId: string, since: Date): CounterEvent[] {
  const db = useDatabase();
  const sinceMs = since.getTime();
  return useObservable(
    () => observeEventsSince(db, counterId, new Date(sinceMs)),
    [],
    [db, counterId, sinceMs],
  );
}
