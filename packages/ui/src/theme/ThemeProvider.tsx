import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';

import {
  type ColorScheme,
  type CustomColors,
  defaultThemeColor,
  makeTheme,
  type Theme,
  type ThemeColor,
  type ThemePreference,
} from './tokens';

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  setColor: (color: ThemeColor) => void;
  customColors: CustomColors;
  setCustomColors: (next: CustomColors | ((prev: CustomColors) => CustomColors)) => void;
}

const noCustomColors: CustomColors = {};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
  /** Preference loaded from storage. Changing it re-syncs the provider. */
  preference?: ThemePreference;
  /** Called whenever the user picks a new preference — persist it here. */
  onPreferenceChange?: (preference: ThemePreference) => void;
  /** Theme color loaded from storage. Changing it re-syncs the provider. */
  color?: ThemeColor;
  /** Called whenever the user picks a new theme color — persist it here. */
  onColorChange?: (color: ThemeColor) => void;
  /** User-picked background/text colors per scheme. Changing it re-syncs the provider. */
  customColors?: CustomColors;
  /** Called whenever the user edits custom colors — persist them here. */
  onCustomColorsChange?: (colors: CustomColors) => void;
}

/**
 * Three-state scheme (system / light / dark), a theme color whose light and
 * dark variants follow the active scheme, and optional user-picked background
 * and text colors per scheme. On native it also overrides
 * `Appearance` so system UI (alerts, keyboards, pickers) matches the app.
 */
export function ThemeProvider({
  children,
  preference: initial = 'system',
  onPreferenceChange,
  color: initialColor = defaultThemeColor,
  onColorChange,
  customColors: initialCustom = noCustomColors,
  onCustomColorsChange,
}: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initial);
  useEffect(() => setPreferenceState(initial), [initial]);

  const [color, setColorState] = useState<ThemeColor>(initialColor);
  useEffect(() => setColorState(initialColor), [initialColor]);

  const [customColors, setCustomState] = useState<CustomColors>(initialCustom);
  // Latest value, so back-to-back updates (two taps before a re-render) compose.
  const customRef = useRef(customColors);
  useEffect(() => {
    customRef.current = initialCustom;
    setCustomState(initialCustom);
  }, [initialCustom]);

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

  const setColor = useCallback(
    (next: ThemeColor) => {
      setColorState(next);
      onColorChange?.(next);
    },
    [onColorChange],
  );

  const setCustomColors = useCallback(
    (next: CustomColors | ((prev: CustomColors) => CustomColors)) => {
      const value = typeof next === 'function' ? next(customRef.current) : next;
      customRef.current = value;
      setCustomState(value);
      onCustomColorsChange?.(value);
    },
    [onCustomColorsChange],
  );

  const value = useMemo(
    () => ({
      theme: makeTheme(scheme, color, customColors),
      preference,
      setPreference,
      setColor,
      customColors,
      setCustomColors,
    }),
    [scheme, color, customColors, preference, setPreference, setColor, setCustomColors],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

/** Typed design tokens for the active color scheme and theme color. */
export const useTheme = (): Theme => useThemeContext().theme;

/** Current preferences and setters (for the settings screen). */
export function useThemePreference() {
  const { preference, setPreference, setColor, customColors, setCustomColors, theme } =
    useThemeContext();
  return {
    preference,
    setPreference,
    scheme: theme.scheme,
    color: theme.color,
    setColor,
    customColors,
    setCustomColors,
  };
}
