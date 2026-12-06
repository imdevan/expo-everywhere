import {
  clearAllData,
  EXPORT_APP_ID,
  exportData,
  ImportError,
  importData,
  parseImport,
  serializeExport,
} from '../backup';
import { counterEvents, counters } from '../collections';
import { getOrCreateDefaultCounter, increment } from '../repository';
import { SCHEMA_VERSION } from '../schema';
import {
  getThemeColor,
  getThemeCustomColors,
  getThemePreference,
  setThemeColor,
  setThemeCustomColors,
  setThemePreference,
} from '../settings';
import { makeTestDatabase } from '../test-helpers';

async function seed() {
  const db = makeTestDatabase();
  const counter = await getOrCreateDefaultCounter(db);
  await increment(db, counter);
  await increment(db, counter);
  return db;
}

describe('backup', () => {
  it('round-trips export → clear → import', async () => {
    const db = await seed();
    await setThemePreference(db, 'light');
    await setThemeColor(db, { light: 'blue', dark: 'pink' });
    await setThemeCustomColors(db, { dark: { background: '#000000' } });
    const before = await exportData(db);
    const text = serializeExport(before);

    await clearAllData(db);
    // Clearing keeps the theme and re-seeds a fresh default counter.
    expect(await getThemePreference(db)).toBe('light');
    expect(await getThemeColor(db)).toEqual({ light: 'blue', dark: 'pink' });
    expect(await getThemeCustomColors(db)).toEqual({ dark: { background: '#000000' } });
    const fresh = await counters(db).query().fetch();
    expect(fresh.map((c) => c.value)).toEqual([0]);
    expect(await counterEvents(db).query().fetchCount()).toBe(0);

    await importData(db, parseImport(text));
    const after = await exportData(db, new Date(before.exportedAt));
    expect(after).toEqual(before);
    expect(after.tables.counters[0]?.value).toBe(2);
  });

  it('import replaces existing data', async () => {
    const source = await seed();
    const envelope = await exportData(source);

    const target = makeTestDatabase();
    const other = await getOrCreateDefaultCounter(target);
    for (let i = 0; i < 5; i++) await increment(target, other);

    await importData(target, envelope);
    expect(await counterEvents(target).query().fetchCount()).toBe(2);
    const [counter] = await counters(target).query().fetch();
    expect(counter?.value).toBe(2);
  });

  it('rejects empty files', () => {
    expect(() => parseImport('')).toThrow(ImportError);
    expect(() => parseImport('   ')).toThrow(/empty/);
  });

  it('rejects malformed JSON', () => {
    expect(() => parseImport('{nope')).toThrow(/valid JSON/);
  });

  it('rejects files from another app', () => {
    expect(() => parseImport(JSON.stringify({ hello: 'world' }))).toThrow(/not a backup/);
  });

  it('rejects files from a newer schema version', () => {
    const file = {
      app: EXPORT_APP_ID,
      schemaVersion: SCHEMA_VERSION + 1,
      exportedAt: new Date().toISOString(),
      tables: {},
    };
    expect(() => parseImport(JSON.stringify(file))).toThrow(/newer version/);
  });

  it('rejects damaged rows', () => {
    const file = {
      app: EXPORT_APP_ID,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      tables: {
        counters: [{ id: 'a', name: 'x', value: 'lots', created_at: 0, updated_at: 0 }],
        counter_events: [],
      },
    };
    expect(() => parseImport(JSON.stringify(file))).toThrow(/damaged/);
  });

  it('rejects events pointing at missing counters', () => {
    const file = {
      app: EXPORT_APP_ID,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      tables: {
        counters: [],
        counter_events: [{ id: 'e', counter_id: 'ghost', delta: 1, created_at: 0 }],
      },
    };
    expect(() => parseImport(JSON.stringify(file))).toThrow(/missing counter/);
  });
});
