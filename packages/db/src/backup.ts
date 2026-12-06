import type { Database, Model } from '@nozbe/watermelondb';
import type { RawRecord } from '@nozbe/watermelondb/RawRecord';
import { z } from 'zod';

import { getOrCreateDefaultCounter } from './repository';
import { Columns, SCHEMA_VERSION, schema, type TableName, Tables } from './schema';
import {
  getThemeColor,
  getThemeCustomColors,
  getThemePreference,
  setThemeColor,
  setThemeCustomColors,
  setThemePreference,
} from './settings';

export const EXPORT_APP_ID = 'expo-everywhere-template';

/* -------------------------------------------------------------------------- */
/*                                   Format                                   */
/* -------------------------------------------------------------------------- */

const id = z.string().min(1);
const timestamp = z.number().int().nonnegative();

const counterRow = z.object({
  id,
  [Columns.counters.name]: z.string(),
  [Columns.counters.value]: z.number().int(),
  [Columns.counters.createdAt]: timestamp,
  [Columns.counters.updatedAt]: timestamp,
});

const counterEventRow = z.object({
  id,
  [Columns.counterEvents.counterId]: id,
  [Columns.counterEvents.delta]: z.union([z.literal(1), z.literal(-1)]),
  [Columns.counterEvents.createdAt]: timestamp,
});

/** Envelope for the current schema version. */
export const exportEnvelopeSchema = z.object({
  app: z.literal(EXPORT_APP_ID),
  schemaVersion: z.literal(SCHEMA_VERSION),
  exportedAt: z.string(),
  tables: z.object({
    [Tables.counters]: z.array(counterRow),
    [Tables.counterEvents]: z.array(counterEventRow),
  }),
});

export type ExportEnvelope = z.infer<typeof exportEnvelopeSchema>;

/** Loose shape used before migrating an older file up to the current version. */
const anyVersionEnvelope = z.object({
  app: z.literal(EXPORT_APP_ID),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.string(),
  tables: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))),
});
type AnyVersionEnvelope = z.infer<typeof anyVersionEnvelope>;

/**
 * Upgrades exported files from older schema versions.
 * Key = version being upgraded *from*. Add one entry per schema bump.
 *
 * @example
 *   1: (s) => ({
 *     ...s,
 *     schemaVersion: 2,
 *     tables: { ...s.tables, counters: s.tables.counters.map((c) => ({ ...c, color: null })) },
 *   }),
 */
export const snapshotMigrations: Record<number, (s: AnyVersionEnvelope) => AnyVersionEnvelope> = {};

export class ImportError extends Error {
  override name = 'ImportError';
}

/* -------------------------------------------------------------------------- */
/*                                   Export                                   */
/* -------------------------------------------------------------------------- */

const tableNames = Object.values(Tables) as TableName[];

function pickColumns(table: TableName, raw: RawRecord): Record<string, unknown> {
  const columns = schema.tables[table]?.columnArray ?? [];
  const row: Record<string, unknown> = { id: raw.id };
  for (const col of columns) row[col.name] = (raw as Record<string, unknown>)[col.name];
  return row;
}

export async function exportData(db: Database, now = new Date()): Promise<ExportEnvelope> {
  const tables: Record<string, unknown[]> = {};
  await db.read(async () => {
    for (const table of tableNames) {
      const records = await db.get(table).query().fetch();
      tables[table] = records.map((r) => pickColumns(table, r._raw));
    }
  }, 'exportData');

  return exportEnvelopeSchema.parse({
    app: EXPORT_APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    tables,
  });
}

export const serializeExport = (envelope: ExportEnvelope) => JSON.stringify(envelope, null, 2);

export const exportFileName = (now = new Date()) =>
  `counter-backup-${now.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;

/* -------------------------------------------------------------------------- */
/*                                   Import                                   */
/* -------------------------------------------------------------------------- */

/** Parses + validates file contents, migrating older versions. Throws ImportError. */
export function parseImport(text: string): ExportEnvelope {
  if (!text.trim()) throw new ImportError('The file is empty.');

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ImportError('The file is not valid JSON.');
  }

  const loose = anyVersionEnvelope.safeParse(json);
  if (!loose.success) throw new ImportError('This file is not a backup from this app.');

  let envelope = loose.data;
  if (envelope.schemaVersion > SCHEMA_VERSION) {
    throw new ImportError(
      `This backup was made by a newer version of the app (schema v${envelope.schemaVersion}). Update the app and try again.`,
    );
  }
  while (envelope.schemaVersion < SCHEMA_VERSION) {
    const migrate = snapshotMigrations[envelope.schemaVersion];
    if (!migrate) {
      throw new ImportError(`Backups from schema v${envelope.schemaVersion} are not supported.`);
    }
    envelope = migrate(envelope);
  }

  const strict = exportEnvelopeSchema.safeParse(envelope);
  if (!strict.success) {
    const issue = strict.error.issues[0];
    throw new ImportError(
      `The backup is damaged${issue ? ` (${issue.path.join('.')}: ${issue.message})` : ''}.`,
    );
  }

  const counterIds = new Set(strict.data.tables.counters.map((c) => c.id));
  for (const e of strict.data.tables.counter_events) {
    if (!counterIds.has(e.counter_id)) {
      throw new ImportError('The backup is damaged (an event points at a missing counter).');
    }
  }
  return strict.data;
}

/**
 * Replace strategy: afterwards the database holds exactly the backup's
 * records. Runs as a single atomic batch, so a failure leaves data untouched.
 */
export async function importData(db: Database, envelope: ExportEnvelope): Promise<void> {
  await db.write(async () => {
    const ops: Model[] = [];
    for (const table of tableNames) {
      const collection = db.get(table);
      const columns = schema.tables[table]?.columnArray ?? [];
      const existing = new Map((await collection.query().fetch()).map((r) => [r.id, r]));

      for (const row of envelope.tables[table] as Record<string, unknown>[]) {
        const record = existing.get(row.id as string);
        if (record) {
          // Same id on both sides: overwrite in place (a destroy + create of the
          // same id can't share one batch).
          existing.delete(record.id);
          ops.push(
            record.prepareUpdate((r) => {
              for (const col of columns) r._setRaw(col.name, row[col.name] as never);
            }),
          );
        } else {
          ops.push(collection.prepareCreateFromDirtyRaw(row as unknown as RawRecord));
        }
      }
      for (const record of existing.values()) ops.push(record.prepareDestroyPermanently());
    }
    await db.batch(ops);
  }, 'importData');
}

/* -------------------------------------------------------------------------- */
/*                                    Clear                                   */
/* -------------------------------------------------------------------------- */

/**
 * Destroys every record and re-seeds the default counter. The theme
 * preference, color and custom colors are device settings, not user data, so they survive.
 *
 * Callers must unmount anything that observes the database first —
 * WatermelonDB requires no live subscriptions during a reset.
 */
export async function clearAllData(db: Database): Promise<void> {
  const theme = await getThemePreference(db);
  const color = await getThemeColor(db);
  const customColors = await getThemeCustomColors(db);
  await db.write(() => db.unsafeResetDatabase(), 'clearAllData');
  await setThemePreference(db, theme);
  if (color) await setThemeColor(db, color);
  if (customColors) await setThemeCustomColors(db, customColors);
  await getOrCreateDefaultCounter(db);
}
