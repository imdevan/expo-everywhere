import {
  getThemeColor,
  getThemeCustomColors,
  getThemePreference,
  setThemeColor,
  setThemeCustomColors,
  setThemePreference,
  type ThemePreference,
} from '@repo/db';
import {
  type CustomColors,
  defaultThemeColors,
  parseCustomColors,
  parseThemeColors,
  type ThemeColors,
  ThemeProvider,
} from '@repo/ui';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { database } from '@/db/database';
import { readThemeBoot } from '@/lib/theme-boot';
import { DataProvider } from './DataProvider';
import { ToastProvider } from './ToastProvider';

interface ThemeSettings {
  preference: ThemePreference;
  themeColors: ThemeColors;
  customColors: CustomColors;
}

async function loadThemeSettings(): Promise<ThemeSettings> {
  const [preference, themeColors, customColors] = await Promise.all([
    getThemePreference(database),
    getThemeColor(database),
    getThemeCustomColors(database),
  ]);
  return {
    preference,
    themeColors: parseThemeColors(themeColors),
    customColors: parseCustomColors(customColors),
  };
}

const sameSettings = (a: ThemeSettings, b: ThemeSettings) =>
  a.preference === b.preference &&
  a.themeColors.light === b.themeColors.light &&
  a.themeColors.dark === b.themeColors.dark &&
  JSON.stringify(a.customColors) === JSON.stringify(b.customColors);

/** All app-wide providers, in dependency order. */
export function AppProviders({ children, onReady }: { children: ReactNode; onReady?: () => void }) {
  // On web, start from the synchronous localStorage copy so the first render
  // already has the right theme. Elsewhere, `undefined` until the stored
  // settings are read (the splash screen covers the wait), so we never flash
  // the wrong theme.
  const [settings, setSettings] = useState<ThemeSettings | undefined>(
    () => readThemeBoot() ?? undefined,
  );

  useEffect(() => {
    loadThemeSettings()
      .then((stored) =>
        setSettings((current) => (current && sameSettings(current, stored) ? current : stored)),
      )
      .catch(() =>
        setSettings(
          (current) =>
            current ?? {
              preference: 'system',
              themeColors: defaultThemeColors,
              customColors: {},
            },
        ),
      );
  }, []);

  const persistPreference = useCallback((next: ThemePreference) => {
    void setThemePreference(database, next);
  }, []);
  const persistThemeColors = useCallback((next: ThemeColors) => {
    void setThemeColor(database, next);
  }, []);
  const persistCustomColors = useCallback((next: CustomColors) => {
    void setThemeCustomColors(database, next);
  }, []);

  if (!settings) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider
          preference={settings.preference}
          onPreferenceChange={persistPreference}
          themeColors={settings.themeColors}
          onThemeColorsChange={persistThemeColors}
          customColors={settings.customColors}
          onCustomColorsChange={persistCustomColors}
        >
          <ToastProvider>
            <DataProvider database={database} onReady={onReady}>
              {children}
            </DataProvider>
          </ToastProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
