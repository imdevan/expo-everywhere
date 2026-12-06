import {
  type ColorScheme,
  type CustomColors,
  makePalette,
  parseCustomColors,
  parseThemeColors,
  type ThemeColors,
  type ThemePreference,
} from '@repo/ui';
import { Platform } from 'react-native';

/**
 * Web only: a synchronous copy of the theme settings in `localStorage`.
 *
 * The database (IndexedDB) loads asynchronously, so on its own the page would
 * paint in the browser's default colors first. The inline script in
 * `public/index.html` reads this key before the first paint and sets the page
 * background, and the app reads it to render the right theme immediately.
 * The database stays the source of truth. Keep the key in sync with that script.
 */
export const THEME_BOOT_KEY = 'app:theme';

interface ThemeBoot {
  preference: ThemePreference;
  themeColors: ThemeColors;
  customColors: CustomColors;
  /** Resolved page backgrounds, so the boot script needs no palette. */
  light: string;
  dark: string;
}

const storage = (): Storage | null => {
  if (Platform.OS !== 'web') return null;
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

const isPreference = (v: unknown): v is ThemePreference =>
  v === 'system' || v === 'light' || v === 'dark';

export function readThemeBoot(): Pick<
  ThemeBoot,
  'preference' | 'themeColors' | 'customColors'
> | null {
  try {
    const raw = storage()?.getItem(THEME_BOOT_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<ThemeBoot>;
    if (!isPreference(value.preference) || !value.themeColors) return null;
    return {
      preference: value.preference,
      themeColors: parseThemeColors(value.themeColors),
      customColors: parseCustomColors(value.customColors),
    };
  } catch {
    return null;
  }
}

export function writeThemeBoot(
  preference: ThemePreference,
  themeColors: ThemeColors,
  customColors: CustomColors,
) {
  const bg = (scheme: ColorScheme) =>
    makePalette(scheme, themeColors[scheme], customColors[scheme]).background;
  const value: ThemeBoot = {
    preference,
    themeColors,
    customColors,
    light: bg('light'),
    dark: bg('dark'),
  };
  try {
    storage()?.setItem(THEME_BOOT_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked or full — the app still works, it just may flash on load.
  }
}
