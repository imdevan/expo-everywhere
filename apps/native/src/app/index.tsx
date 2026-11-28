import { dayKey } from '@repo/db';
import { Grid, Page, Section } from '@repo/ui';
import { useMemo } from 'react';

import { CounterCard } from '@/components/CounterCard';
import { HEATMAP_MAX_WEEKS, Heatmap } from '@/components/Heatmap';
import { StatTile } from '@/components/StatTile';
import { startOfDayAgo, useDefaultCounter, useEventsSince } from '@/hooks/useCounter';

const fmt = (n: number) => (n > 0 ? `+${n}` : String(n));

export default function CounterScreen() {
  const { snapshot, increment, decrement } = useDefaultCounter();
  // Stable for the session; covers the widest heatmap.
  const since = useMemo(() => startOfDayAgo(HEATMAP_MAX_WEEKS * 7 + 7), []);
  const events = useEventsSince(snapshot?.counter.id ?? '', since);

  const stats = useMemo(() => {
    const today = dayKey(new Date());
    const weekStart = startOfDayAgo(6).getTime();
    let todayNet = 0;
    let todayPresses = 0;
    let weekPresses = 0;
    const days = new Set<string>();
    for (const e of events) {
      days.add(dayKey(e.createdAt));
      if (dayKey(e.createdAt) === today) {
        todayNet += e.delta;
        todayPresses++;
      }
      if (e.createdAt.getTime() >= weekStart) weekPresses++;
    }
    return { todayNet, todayPresses, weekPresses, activeDays: days.size };
  }, [events]);

  if (!snapshot) return <Page>{null}</Page>;

  return (
    <Page
      title="Counter"
      subtitle="Every press is saved to WatermelonDB, on-device."
      maxWidth={960}
    >
      <Grid columns={{ base: 1, lg: 2 }} gap={6}>
        <CounterCard value={snapshot.value} onIncrement={increment} onDecrement={decrement} />
        <Grid columns={{ base: 3, lg: 1 }} gap={{ base: 3, md: 4 }}>
          <StatTile
            label="Today"
            value={fmt(stats.todayNet)}
            hint={`${stats.todayPresses} ${stats.todayPresses === 1 ? 'press' : 'presses'}`}
          />
          <StatTile label="Last 7 days" value={String(stats.weekPresses)} hint="presses" />
          <StatTile label="Active days" value={String(stats.activeDays)} hint="past year" />
        </Grid>
      </Grid>

      <Section title="Activity" description="Presses per day, newest on the right.">
        <Heatmap events={events} />
      </Section>
    </Page>
  );
}
