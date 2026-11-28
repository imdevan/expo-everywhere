# Adding a table, model or migration

All database code lives in `packages/db/src`.

## New table

1. **Names** — add the table and its columns to `Tables` and `Columns` in `schema.ts`. Use these constants everywhere instead of raw strings.
2. **Schema** — add a `tableSchema(...)` to `schema`. Index columns you filter on (`isIndexed: true`).
3. **Model** — create `models/Thing.ts`:

   ```ts
   import { Model } from '@nozbe/watermelondb';
   import { date, field, readonly, text } from '@nozbe/watermelondb/decorators';
   import { Columns, Tables } from '../schema';

   const c = Columns.things;

   export class Thing extends Model {
     static override table = Tables.things;
     @text(c.title) title!: string;
     @field(c.done) done!: boolean;
     @readonly @date(c.createdAt) createdAt!: Date;
   }
   ```

   Relations: `@relation(Tables.parents, c.parentId)` on the child plus `@children(Tables.things)` on the parent, and matching `static associations` on both.
4. **Register** — add the class to `modelClasses` in `models/index.ts` and a typed accessor in `collections.ts`.
5. **Repository** — put reads/writes in `repository.ts` (or a new file). All writes go inside `db.write(...)`; combine several with `db.batch(...)`.
6. **Backup** — add a zod row schema for the table to `exportEnvelopeSchema` in `backup.ts`. Export/import/clear pick up every table in `Tables` automatically.
7. **Test** — add cases in `src/__tests__` (in-memory LokiJS, `bun run test`).

## Changing the schema of a shipped app (migration)

Users already have data on disk, so never edit an existing table definition without a migration.

1. Bump `SCHEMA_VERSION` in `schema.ts` and update the table definitions.
2. Add a step to `migrations.ts`:

   ```ts
   import { addColumns, createTable, schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';

   export const migrations = schemaMigrations({
     migrations: [
       {
         toVersion: 2,
         steps: [
           addColumns({ table: Tables.counters, columns: [{ name: 'color', type: 'string', isOptional: true }] }),
         ],
       },
     ],
   });
   ```

3. Add a **snapshot migration** in `backup.ts` (`snapshotMigrations[1] = (s) => ({ ...s, schemaVersion: 2, ... })`) so backups exported by older versions still import.
4. Update the zod row schemas in `backup.ts` to the new shape.

## Using data in the UI

Use `useDatabase()` and `useObservable()` from `@repo/db/react`, passing a query's `.observe()`. Components re-render whenever matching records change. No manual refetching. WatermelonDB re-emits the *same* record instance on update, so map it to a fresh object (see `apps/native/src/hooks/useCounter.ts`).
