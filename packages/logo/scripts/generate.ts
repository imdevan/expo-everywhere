#!/usr/bin/env bun
/**
 * Turns the logo in this package into every app icon, splash image, and
 * favicon. Targets are switched on and off in logo.config.js. The output is
 * committed, so nothing here runs during a build.
 *
 *   bun generate:logo-assets
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, relative } from 'node:path';
import sharp, { type Sharp } from 'sharp';

import { loadConfig, type ResolvedConfig } from './config';

const packageDir = join(import.meta.dirname, '..');
const repoRoot = join(packageDir, '../..');
const nativeImages = join(repoRoot, 'apps/native/assets/images');
const webIcons = join(repoRoot, 'apps/web/public/icons');
const desktopDir = join(repoRoot, 'apps/desktop');

/**
 * Size of the logo's bounding box as a share of the canvas. Tuned to the
 * original hand-made assets.
 */
const LOGO_SCALE = {
  /** Full-bleed icon: big, but clear of the corners iOS and maskable icons round off. */
  icon: 0.54,
  /** Android adaptive foreground: inside the 66dp safe zone of the 108dp layer. */
  adaptive: 0.34,
};
/** Corner radius of rounded tiles (splash, favicon) as a share of their size. */
const TILE_RADIUS = 0.225;
/** Splash tile size on its 1024px canvas; expo-splash-screen scales the whole image. */
const SPLASH_TILE = 800;

const config = await loadConfig(packageDir);
const written: string[] = [];

/** The logo rendered to fit inside a `box`×`box` square, transparent. */
async function logo(box: number): Promise<Buffer> {
  const isSvg = extname(config.logo).toLowerCase() === '.svg';
  let input = sharp(config.logo);
  if (isSvg) {
    // Rasterize SVGs at the target size instead of upscaling a 72dpi render.
    const { width = box, height = box } = await input.metadata();
    const density = Math.min(72 * (box / Math.max(width, height)) * 2, 10000);
    input = sharp(config.logo, { density });
  } else {
    const { width = 0, height = 0 } = await input.metadata();
    if (Math.max(width, height) < box) {
      console.warn(`! logo is ${width}×${height}; upscaling to ${box}px will look soft`);
    }
  }
  return input
    .resize(box, box, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

/** The icon background, `size`×`size`. */
async function background(size: number): Promise<Buffer> {
  if ('color' in config.background) {
    return sharp({
      create: { width: size, height: size, channels: 4, background: config.background.color },
    })
      .png()
      .toBuffer();
  }
  return sharp(config.background.image, { density: 300 })
    .resize(size, size, { fit: 'cover' })
    .png()
    .toBuffer();
}

/** Full-bleed square icon: background with the logo centered. */
async function icon(size: number): Promise<Sharp> {
  const mark = await logo(Math.round(size * LOGO_SCALE.icon));
  const composed = await sharp(await background(size))
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer();
  return sharp(composed).flatten({ background: '#ffffff' });
}

/** The icon cut into a rounded square, transparent outside the corners. */
async function tile(size: number): Promise<Buffer> {
  const r = Math.round(size * TILE_RADIUS);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}"/></svg>`,
  );
  return sharp(await (await icon(size)).ensureAlpha().png().toBuffer())
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

/** The logo centered on a transparent `size` canvas, optionally as a white silhouette. */
async function layer(size: number, scale: number, silhouette = false): Promise<Buffer> {
  let mark = await logo(Math.round(size * scale));
  if (silhouette) {
    const box = Math.round(size * scale);
    mark = await sharp({ create: { width: box, height: box, channels: 4, background: '#ffffff' } })
      .composite([{ input: mark, blend: 'dest-in' }])
      .png()
      .toBuffer();
  }
  return sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function write(path: string, image: Buffer | Sharp) {
  const out = Buffer.isBuffer(image) ? sharp(image) : image;
  writeFileSync(path, await out.png({ compressionLevel: 9 }).toBuffer());
  written.push(relative(repoRoot, path));
}

const generators: Record<keyof ResolvedConfig['targets'], () => Promise<void>> = {
  async ios() {
    await write(join(nativeImages, 'icon.png'), (await icon(1024)).removeAlpha());
  },

  async android() {
    await write(
      join(nativeImages, 'android-icon-foreground.png'),
      await layer(1024, LOGO_SCALE.adaptive),
    );
    await write(
      join(nativeImages, 'android-icon-background.png'),
      sharp(await background(1024)).removeAlpha(),
    );
    await write(
      join(nativeImages, 'android-icon-monochrome.png'),
      await layer(1024, LOGO_SCALE.adaptive, true),
    );
  },

  async splashScreen() {
    const canvas = sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    }).composite([{ input: await tile(SPLASH_TILE), gravity: 'center' }]);
    await write(join(nativeImages, 'splash-icon.png'), canvas);
  },

  async favicon() {
    await write(join(nativeImages, 'favicon.png'), await tile(48));
    // PWA icons stay full-bleed and opaque: they double as maskable icons.
    for (const [file, size] of [
      ['icon-192.png', 192],
      ['icon-512.png', 512],
      ['apple-touch-icon.png', 180],
    ] as const) {
      await write(join(webIcons, file), (await icon(size)).removeAlpha());
    }
  },

  async desktop() {
    const tmp = mkdtempSync(join(tmpdir(), 'logo-'));
    try {
      const source = join(tmp, 'icon.png');
      writeFileSync(source, await (await icon(1024)).png().toBuffer());
      const out = join(tmp, 'icons');
      try {
        execFileSync('bun', ['x', 'tauri', 'icon', source, '--output', out], {
          cwd: desktopDir,
          stdio: 'pipe',
        });
      } catch (error) {
        const { stderr } = error as { stderr?: Buffer };
        throw new Error(`tauri icon failed:\n${stderr?.toString() ?? error}`);
      }
      // Only the desktop files: Expo owns the mobile icons, so skip tauri's
      // android/ and ios/ folders.
      for (const file of readdirSync(out)) {
        if (!statSync(join(out, file)).isFile()) continue;
        const dest = join(desktopDir, 'src-tauri/icons', file);
        copyFileSync(join(out, file), dest);
        written.push(relative(repoRoot, dest));
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  },
};

for (const [target, enabled] of Object.entries(config.targets)) {
  const name = target as keyof typeof generators;
  if (!enabled) {
    console.log(`- ${name} (disabled in logo.config.js)`);
    continue;
  }
  const start = written.length;
  await generators[name]();
  console.log(`✓ ${name}`);
  for (const file of written.slice(start)) console.log(`    ${file}`);
}
