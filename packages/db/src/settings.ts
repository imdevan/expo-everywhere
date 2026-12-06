import type { Database } from '@nozbe/watermelondb';
import { localStorageKey } from '@nozbe/watermelondb/Database/LocalStorage';

export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = localStorageKey<ThemePreference>('theme_preference');
const THEME_COLOR_KEY = localStorageKey<unknown>('theme_color');

const isThemePreference = (v: unknown): v is ThemePreference =>
  v === 'system' || v === 'light' || v === 'dark';

/**
 * Small key/value settings, stored in WatermelonDB's LocalStorage so the
 * app needs no extra storage dependency.
 */
export async function getThemePreference(db: Database): Promise<ThemePreference> {
  const value = await db.localStorage.get(THEME_KEY);
  return isThemePreference(value) ? value : 'system';
}

export async function setThemePreference(db: Database, value: ThemePreference): Promise<void> {
  await db.localStorage.set(THEME_KEY, value);
}

/**
 * Highlight color(s) as stored, or `null` if none was picked yet: `{ light, dark }`,
 * or a single name/hex from older versions. The UI package owns the valid
 * values, so callers validate it (`parseThemeColors`).
 */
export async function getThemeColor(db: Database): Promise<unknown> {
  return (await db.localStorage.get(THEME_COLOR_KEY)) ?? null;
}

export async function setThemeColor(db: Database, value: unknown): Promise<void> {
  await db.localStorage.set(THEME_COLOR_KEY, value);
}

const CUSTOM_COLORS_KEY = localStorageKey<unknown>('theme_custom_colors');

/**
 * User-picked background/text colors, as stored (or `null`). The UI package
 * owns their shape, so callers validate it (`parseCustomColors`).
 */
export async function getThemeCustomColors(db: Database): Promise<unknown> {
  return (await db.localStorage.get(CUSTOM_COLORS_KEY)) ?? null;
}

export async function setThemeCustomColors(db: Database, value: unknown): Promise<void> {
  await db.localStorage.set(CUSTOM_COLORS_KEY, value);
}
