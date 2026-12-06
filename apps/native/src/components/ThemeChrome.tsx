import { luminance, useTheme, useThemePreference } from '@repo/ui';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { isTauri } from '@/lib/platform';
import { writeThemeBoot } from '@/lib/theme-boot';

/** Keeps OS-level chrome (status/navigation bars, window, document) in sync with the app theme. */
export function ThemeChrome() {
  const { scheme, colors } = useTheme();
  const { preference, themeColors, customColors } = useThemePreference();
  // Bars follow how light the background actually is, since custom colors can
  // put a light background in dark mode (or the reverse).
  const darkBg = luminance(colors.background) <= 0.4;

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background);

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // The boot script in public/index.html paints <html> before the app loads;
      // keep it (and body) matching as the theme changes.
      const root = document.documentElement;
      root.style.colorScheme = darkBg ? 'dark' : 'light';
      root.style.backgroundColor = colors.background;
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
  }, [scheme, darkBg, colors.background]);

  // Web: remember the settings synchronously for the next page load (no flash).
  useEffect(
    () => writeThemeBoot(preference, themeColors, customColors),
    [preference, themeColors, customColors],
  );

  return (
    <>
      <StatusBar style={darkBg ? 'light' : 'dark'} />
      {Platform.OS === 'android' ? <NavigationBar style={darkBg ? 'dark' : 'light'} /> : null}
    </>
  );
}
