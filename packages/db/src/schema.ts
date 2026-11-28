import { appSchema, tableSchema } from '@nozbe/watermelondb';

/**
 * Single source of truth for table and column names.
 * Import these instead of typing raw strings anywhere in the app.
 */
export const Tables = {
  counters: 'counters',
  counterEvents: 'counter_events',
} as const;

export type TableName = (typeof Tables)[keyof typeof Tables];

export const Columns = {
  counters: {
    name: 'name',
    value: 'value',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  counterEvents: {
    counterId: 'counter_id',
    delta: 'delta',
    createdAt: 'created_at',
  },
} as const;

/** Bump this together with a new entry in `migrations.ts`. */
export const SCHEMA_VERSION = 1;

export const schema = appSchema({
  version: SCHEMA_VERSION,
  tables: [
    tableSchema({
      name: Tables.counters,
      columns: [
        { name: Columns.counters.name, type: 'string' },
        { name: Columns.counters.value, type: 'number' },
        { name: Columns.counters.createdAt, type: 'number' },
        { name: Columns.counters.updatedAt, type: 'number' },
      ],
    }),
    tableSchema({
      name: Tables.counterEvents,
      columns: [
        { name: Columns.counterEvents.counterId, type: 'string', isIndexed: true },
        { name: Columns.counterEvents.delta, type: 'number' },
        { name: Columns.counterEvents.createdAt, type: 'number', isIndexed: true },
      ],
    }),
  ],
});
