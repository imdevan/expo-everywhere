import { schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';

/**
 * Database migrations. To change the schema:
 *   1. Bump SCHEMA_VERSION in schema.ts and update the table definitions there.
 *   2. Add a migration below with `toVersion` equal to the new version.
 *   3. If the change affects exported data, add a snapshot migration in backup.ts.
 *
 * @example
 *   {
 *     toVersion: 2,
 *     steps: [
 *       addColumns({
 *         table: Tables.counters,
 *         columns: [{ name: 'color', type: 'string', isOptional: true }],
 *       }),
 *     ],
 *   },
 */
export const migrations = schemaMigrations({
  migrations: [],
});
