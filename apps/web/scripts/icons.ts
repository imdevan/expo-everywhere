#!/usr/bin/env bun
/**
 * Regenerates the PWA icons in public/icons from the app icon. Needs
 * ImageMagick 7 (`magick`). The icons are committed, so CI doesn't need it.
 *
 * The source icon should be full-bleed (no transparency) with its artwork
 * inside the central 80% circle — it doubles as the maskable icon.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const source = join(root, '../native/assets/images/icon.png');
const sizes = { 'icon-192.png': 192, 'icon-512.png': 512, 'apple-touch-icon.png': 180 };

for (const [file, size] of Object.entries(sizes)) {
  execFileSync('magick', [
    source,
    '-resize',
    `${size}x${size}`,
    '-strip',
    join(root, 'public/icons', file),
  ]);
  console.log(`✓ public/icons/${file}`);
}
