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
  defaultThemeColors,
  makeTheme,
  type Theme,
  type ThemeColor,
  type ThemeColors,
  type ThemePreference,
} from './tokens';

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  themeColors: ThemeColors;
  setThemeColors: (next: ThemeColors | ((prev: ThemeColors) => ThemeColors)) => void;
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
  /** Highlight colors (per scheme) loaded from storage. Changing it re-syncs the provider. */
  themeColors?: ThemeColors;
  /** Called whenever the user picks a new highlight color — persist it here. */
  onThemeColorsChange?: (colors: ThemeColors) => void;
  /** User-picked background/text colors per scheme. Changing it re-syncs the provider. */
  customColors?: CustomColors;
  /** Called whenever the user edits custom colors — persist them here. */
  onCustomColorsChange?: (colors: CustomColors) => void;
}

/**
 * Three-state scheme (system / light / dark), plus a highlight color and optional
 * user-picked background and text colors, each chosen per scheme. On native it also overrides
 * `Appearance` so system UI (alerts, keyboards, pickers) matches the app.
 */
export function ThemeProvider({
  children,
  preference: initial = 'system',
  onPreferenceChange,
  themeColors: initialThemeColors = defaultThemeColors,
  onThemeColorsChange,
  customColors: initialCustom = noCustomColors,
  onCustomColorsChange,
}: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initial);
  useEffect(() => setPreferenceState(initial), [initial]);

  const [themeColors, setThemeColorsState] = useState<ThemeColors>(initialThemeColors);
  const themeColorsRef = useRef(themeColors);
  useEffect(() => {
    themeColorsRef.current = initialThemeColors;
    setThemeColorsState(initialThemeColors);
  }, [initialThemeColors]);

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

  const setThemeColors = useCallback(
    (next: ThemeColors | ((prev: ThemeColors) => ThemeColors)) => {
      const value = typeof next === 'function' ? next(themeColorsRef.current) : next;
      themeColorsRef.current = value;
      setThemeColorsState(value);
      onThemeColorsChange?.(value);
    },
    [onThemeColorsChange],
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
      theme: makeTheme(scheme, themeColors, customColors),
      preference,
      setPreference,
      themeColors,
      setThemeColors,
      customColors,
      setCustomColors,
    }),
    [scheme, themeColors, customColors, preference, setPreference, setThemeColors, setCustomColors],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

/** Typed design tokens for the active color scheme and highlight color. */
export const useTheme = (): Theme => useThemeContext().theme;

/** Current preferences and setters (for the settings screen). */
export function useThemePreference() {
  const {
    preference,
    setPreference,
    themeColors,
    setThemeColors,
    customColors,
    setCustomColors,
    theme,
  } = useThemeContext();
  const { scheme } = theme;
  /** Sets the highlight color for the active scheme only. */
  const setColor = useCallback(
    (next: ThemeColor) => setThemeColors((prev) => ({ ...prev, [scheme]: next })),
    [setThemeColors, scheme],
  );
  return {
    preference,
    setPreference,
    scheme,
    /** Highlight color of the active scheme. */
    color: theme.color,
    setColor,
    themeColors,
    setThemeColors,
    customColors,
    setCustomColors,
  };
}
