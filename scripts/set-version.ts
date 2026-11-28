#!/usr/bin/env bun
/**
 * Sets the app version everywhere from one command:
 *   bun run version:set 1.2.0
 *
 * The root package.json is the source of truth: the Expo config and
 * tauri.conf.json read it directly. This script also keeps the workspace
 * package.json files and Cargo.toml in step so nothing drifts.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('Usage: bun run version:set <major.minor.patch>');
  process.exit(1);
}

const root = join(import.meta.dir, '..');

for (const file of ['package.json', 'apps/native/package.json', 'apps/desktop/package.json']) {
  const path = join(root, file);
  const pkg = JSON.parse(readFileSync(path, 'utf8'));
  pkg.version = version;
  writeFileSync(path, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(`✓ ${file}`);
}

const cargo = join(root, 'apps/desktop/src-tauri/Cargo.toml');
writeFileSync(
  cargo,
  readFileSync(cargo, 'utf8').replace(/^version = ".*"$/m, `version = "${version}"`),
);
console.log('✓ apps/desktop/src-tauri/Cargo.toml');

console.log(
  `\nVersion set to ${version}. Release with:\n  git commit -am "v${version}" && git tag v${version} && git push --follow-tags`,
);
