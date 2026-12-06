import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export type LogoConfig = {
  /** Path to the mark (SVG, PNG, or JPG), relative to logo.config.js. */
  logo: string;
  /** Path to a background image, or a hex color like `#2AAA62`. */
  background: string;
  splashScreen?: boolean;
  favicon?: boolean;
  android?: boolean;
  ios?: boolean;
  desktop?: boolean;
};

export const targets = ['splashScreen', 'favicon', 'android', 'ios', 'desktop'] as const;
export type Target = (typeof targets)[number];

export type ResolvedConfig = {
  logo: string;
  background: { color: string } | { image: string };
  targets: Record<Target, boolean>;
};

const imageExtensions = new Set(['.svg', '.png', '.jpg', '.jpeg']);
const hexColor = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** Loads and validates logo.config.js from `dir`, resolving paths against it. */
export async function loadConfig(dir: string): Promise<ResolvedConfig> {
  const file = join(dir, 'logo.config.js');
  if (!existsSync(file)) throw new Error(`Missing ${file}`);

  const raw: unknown = (await import(pathToFileURL(file).href)).default;
  if (!raw || typeof raw !== 'object') throw new Error('logo.config.js must export an object');
  const config = raw as Record<string, unknown>;
  const errors: string[] = [];

  const known = new Set<string>(['logo', 'background', ...targets]);
  for (const key of Object.keys(config)) {
    if (!known.has(key)) errors.push(`unknown option "${key}"`);
  }

  const image = (key: string): string | undefined => {
    const value = config[key];
    if (typeof value !== 'string') {
      errors.push(`"${key}" must be a path`);
      return undefined;
    }
    const path = join(dir, value);
    if (!imageExtensions.has(extname(path).toLowerCase())) {
      errors.push(`"${key}" must be an .svg, .png, or .jpg file (got ${value})`);
    } else if (!existsSync(path)) {
      errors.push(`"${key}" file not found: ${value}`);
    }
    return path;
  };

  const logo = image('logo');
  let background: ResolvedConfig['background'] | undefined;
  if (typeof config.background === 'string' && config.background.startsWith('#')) {
    if (hexColor.test(config.background)) background = { color: config.background };
    else errors.push(`"background" is not a valid hex color: ${config.background}`);
  } else {
    const path = image('background');
    if (path) background = { image: path };
  }

  const resolvedTargets = {} as Record<Target, boolean>;
  for (const target of targets) {
    const value = config[target] ?? true;
    if (typeof value !== 'boolean') errors.push(`"${target}" must be true or false`);
    resolvedTargets[target] = value === true;
  }

  if (errors.length || !logo || !background) {
    throw new Error(`Invalid logo.config.js:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { logo, background, targets: resolvedTargets };
}
