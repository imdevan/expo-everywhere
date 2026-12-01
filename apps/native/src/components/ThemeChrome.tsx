import { useTheme } from '@repo/ui';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { isTauri } from '@/lib/platform';

/** Keeps OS-level chrome (status/navigation bars, window, document) in sync with the app theme. */
export function ThemeChrome() {
  const { scheme, colors } = useTheme();

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background);

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = scheme;
      document.body.style.backgroundColor = colors.background;
      // Browser/PWA title bar: follow the in-app theme, not just the OS one
      // (the Pages build ships light + dark `theme-color` tags; see apps/web).
      for (const tag of document.querySelectorAll('meta[name="theme-color"]')) {
        tag.setAttribute('content', colors.background);
      }
    }

    if (isTauri()) {
      import('@tauri-apps/api/window')
        .then(({ getCurrentWindow }) => getCurrentWindow().setTheme(scheme))
        .catch(() => {});
    }
  }, [scheme, colors.background]);

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {Platform.OS === 'android' ? (
        <NavigationBar style={scheme === 'dark' ? 'dark' : 'light'} />
      ) : null}
    </>
  );
}
