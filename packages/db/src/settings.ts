import type { Database } from '@nozbe/watermelondb';
import { localStorageKey } from '@nozbe/watermelondb/Database/LocalStorage';

export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = localStorageKey<ThemePreference>('theme_preference');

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
