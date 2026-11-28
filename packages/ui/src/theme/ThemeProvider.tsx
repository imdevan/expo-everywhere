import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { type ColorScheme, makeTheme, type Theme, type ThemePreference } from './tokens';

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
  /** Preference loaded from storage. Changing it re-syncs the provider. */
  preference?: ThemePreference;
  /** Called whenever the user picks a new preference — persist it here. */
  onPreferenceChange?: (preference: ThemePreference) => void;
}

/**
 * Three-state theme (system / light / dark). On native it also overrides
 * `Appearance` so system UI (alerts, keyboards, pickers) matches the app.
 */
export function ThemeProvider({
  children,
  preference: initial = 'system',
  onPreferenceChange,
}: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initial);
  useEffect(() => setPreferenceState(initial), [initial]);

  useEffect(() => {
    if (typeof Appearance.setColorScheme === 'function') {
      try {
        Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
      } catch {
        // Not supported on this platform (e.g. web) — the app theme still applies.
      }
    }
  }, [preference]);

  const system = useColorScheme();
  const scheme: ColorScheme =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  const setPreference = useCallback(
    (next: ThemePreference) => {
      setPreferenceState(next);
      onPreferenceChange?.(next);
    },
    [onPreferenceChange],
  );

  const value = useMemo(
    () => ({ theme: makeTheme(scheme), preference, setPreference }),
    [scheme, preference, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

/** Typed design tokens for the active color scheme. */
export const useTheme = (): Theme => useThemeContext().theme;

/** Current preference and a setter (for the settings screen). */
export function useThemePreference() {
  const { preference, setPreference, theme } = useThemeContext();
  return { preference, setPreference, scheme: theme.scheme };
}
