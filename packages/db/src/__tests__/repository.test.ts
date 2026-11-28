import { counterEvents } from '../collections';
import {
  activityByDay,
  DEFAULT_COUNTER_ID,
  dayKey,
  decrement,
  getOrCreateDefaultCounter,
  increment,
} from '../repository';
import { getThemePreference, setThemePreference } from '../settings';
import { makeTestDatabase } from '../test-helpers';

describe('repository', () => {
  it('creates the default counter once', async () => {
    const db = makeTestDatabase();
    const a = await getOrCreateDefaultCounter(db);
    const b = await getOrCreateDefaultCounter(db);
    expect(a.id).toBe(DEFAULT_COUNTER_ID);
    expect(b.id).toBe(a.id);
    expect(a.value).toBe(0);
    expect(a.createdAt).toBeInstanceOf(Date);
  });

  it('increments and decrements, recording events', async () => {
    const db = makeTestDatabase();
    const counter = await getOrCreateDefaultCounter(db);
    await increment(db, counter);
    await increment(db, counter);
    await decrement(db, counter);
    expect(counter.value).toBe(1);

    const events = await counter.events.fetch();
    expect(events.map((e) => e.delta).sort()).toEqual([-1, 1, 1]);
    expect(events.every((e) => e.counterId === counter.id)).toBe(true);
    expect(await counterEvents(db).query().fetchCount()).toBe(3);
  });

  it('allows negative values', async () => {
    const db = makeTestDatabase();
    const counter = await getOrCreateDefaultCounter(db);
    await decrement(db, counter);
    expect(counter.value).toBe(-1);
  });

  it('aggregates activity per day', async () => {
    const db = makeTestDatabase();
    const counter = await getOrCreateDefaultCounter(db);
    await increment(db, counter);
    await decrement(db, counter);
    const map = activityByDay(await counter.events.fetch());
    expect(map.get(dayKey(new Date()))).toBe(2);
  });

  it('persists the theme preference with a safe default', async () => {
    const db = makeTestDatabase();
    expect(await getThemePreference(db)).toBe('system');
    await setThemePreference(db, 'dark');
    expect(await getThemePreference(db)).toBe('dark');
  });
});
