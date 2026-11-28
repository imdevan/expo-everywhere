import { getThemePreference, setThemePreference, type ThemePreference } from '@repo/db';
import { ThemeProvider } from '@repo/ui';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { database } from '@/db/database';
import { DataProvider } from './DataProvider';
import { ToastProvider } from './ToastProvider';

/** All app-wide providers, in dependency order. */
export function AppProviders({ children, onReady }: { children: ReactNode; onReady?: () => void }) {
  // `undefined` until the stored preference is read, so we never flash the wrong theme.
  const [preference, setPreference] = useState<ThemePreference>();

  useEffect(() => {
    getThemePreference(database)
      .then(setPreference)
      .catch(() => setPreference('system'));
  }, []);

  const persist = useCallback((next: ThemePreference) => {
    void setThemePreference(database, next);
  }, []);

  if (!preference) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider preference={preference} onPreferenceChange={persist}>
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
