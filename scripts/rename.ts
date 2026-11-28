#!/usr/bin/env bun
/**
 * Renames the template for a new project:
 *   bun run rename --name "My App" --id com.acme.myapp [--slug my-app] [--scheme myapp]
 *
 * Updates the Expo identity (apps/native/app.identity.json), the Tauri product
 * name / identifier / window title, and the Maestro flows.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    id: { type: 'string' },
    slug: { type: 'string' },
    scheme: { type: 'string' },
  },
});

if (!values.name || !values.id || !/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/i.test(values.id)) {
  console.error(
    'Usage: bun run rename --name "My App" --id com.acme.myapp [--slug my-app] [--scheme myapp]',
  );
  process.exit(1);
}

const name = values.name;
const id = values.id;
const slug =
  values.slug ??
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const scheme = values.scheme ?? slug.replace(/-/g, '');
const root = join(import.meta.dir, '..');

const editJson = <T>(file: string, edit: (json: T) => void) => {
  const path = join(root, file);
  const json = JSON.parse(readFileSync(path, 'utf8')) as T;
  edit(json);
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
  console.log(`✓ ${file}`);
};

const oldId = JSON.parse(
  readFileSync(join(root, 'apps/native/app.identity.json'), 'utf8'),
).bundleId;

editJson<Record<string, string>>('apps/native/app.identity.json', (j) => {
  Object.assign(j, { name, slug, scheme, bundleId: id });
});

editJson<{ productName: string; identifier: string; app: { windows: { title: string }[] } }>(
  'apps/desktop/src-tauri/tauri.conf.json',
  (j) => {
    j.productName = name;
    j.identifier = id;
    for (const w of j.app.windows) w.title = name;
  },
);

for (const flow of ['apps/native/e2e/counter.yaml', 'apps/native/e2e/settings.yaml']) {
  const path = join(root, flow);
  writeFileSync(path, readFileSync(path, 'utf8').replaceAll(oldId, id));
  console.log(`✓ ${flow}`);
}

console.log(
  `\nRenamed to "${name}" (${id}). If you had generated ios/ and android/, run:\n  cd apps/native && bun run prebuild`,
);
