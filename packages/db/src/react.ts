import { useEffect, useState } from 'react';
import type { Observable } from 'rxjs';

export { DatabaseProvider, useDatabase } from '@nozbe/watermelondb/react';

/**
 * Subscribes to a WatermelonDB observable (query.observe(), record.observe(), …).
 * Re-renders on every emission; resubscribes when `deps` change.
 */
export function useObservable<T>(
  factory: () => Observable<T>,
  initial: T,
  deps: readonly unknown[],
): T {
  const [value, setValue] = useState<T>(initial);
  useEffect(
    () => {
      const sub = factory().subscribe(setValue);
      return () => sub.unsubscribe();
    },
    // biome-ignore lint/correctness/useExhaustiveDependencies: deps are supplied by the caller
    deps,
  );
  return value;
}
