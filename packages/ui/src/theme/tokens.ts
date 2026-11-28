import { Platform } from 'react-native';

export type ColorScheme = 'light' | 'dark';
export type ThemePreference = 'system' | ColorScheme;

/** Semantic colors. Components should only ever reference these keys. */
export interface Palette {
  background: string;
  surface: string;
  surfaceRaised: string;
  surfacePressed: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  accent: string;
  accentPressed: string;
  onAccent: string;
  accentSoft: string;
  danger: string;
  dangerSoft: string;
  onDanger: string;
  success: string;
  focus: string;
  overlay: string;
  /** Git-style activity scale, from "no activity" to "most active". */
  heatmap: readonly [string, string, string, string, string];
}

export const palettes: Record<ColorScheme, Palette> = {
  light: {
    background: '#F7F7F5',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfacePressed: '#EFEFEC',
    border: '#E6E6E1',
    borderStrong: '#D2D2CB',
    text: '#17171A',
    textMuted: '#5E5E66',
    textSubtle: '#8D8D96',
    accent: '#1F9D55',
    accentPressed: '#17824A',
    onAccent: '#FFFFFF',
    accentSoft: '#E3F5EA',
    danger: '#D93636',
    dangerSoft: '#FCE8E8',
    onDanger: '#FFFFFF',
    success: '#1F9D55',
    focus: '#3B82F6',
    overlay: 'rgba(15, 15, 20, 0.4)',
    heatmap: ['#EBEDF0', '#9BE9A8', '#40C463', '#30A14E', '#216E39'],
  },
  dark: {
    background: '#0C0D0F',
    surface: '#151619',
    surfaceRaised: '#1C1D21',
    surfacePressed: '#25262B',
    border: '#26272C',
    borderStrong: '#36373D',
    text: '#F2F2F3',
    textMuted: '#A3A3AD',
    textSubtle: '#71717B',
    accent: '#3DD47A',
    accentPressed: '#2FB566',
    onAccent: '#06210F',
    accentSoft: '#12291B',
    danger: '#F06262',
    dangerSoft: '#2D1517',
    onDanger: '#1F0505',
    success: '#3DD47A',
    focus: '#60A5FA',
    overlay: 'rgba(0, 0, 0, 0.6)',
    heatmap: ['#1B1D22', '#0E4429', '#006D32', '#26A641', '#39D353'],
  },
};

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;
export type SpacingToken = keyof typeof spacing;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;

const fontFamily = Platform.select({
  ios: { sans: 'System', rounded: 'ui-rounded', mono: 'Menlo' },
  android: { sans: 'sans-serif', rounded: 'sans-serif', mono: 'monospace' },
  default: {
    sans: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    rounded: 'ui-rounded, "SF Pro Rounded", Inter, system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  },
});

export const typography = {
  display: { fontFamily: fontFamily.rounded, fontSize: 96, lineHeight: 104, fontWeight: '700' },
  title: { fontFamily: fontFamily.sans, fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontFamily: fontFamily.sans, fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontFamily: fontFamily.sans, fontSize: 16, lineHeight: 22, fontWeight: '400' },
  label: { fontFamily: fontFamily.sans, fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontFamily: fontFamily.sans, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  overline: {
    fontFamily: fontFamily.sans,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  mono: { fontFamily: fontFamily.mono, fontSize: 14, lineHeight: 20, fontWeight: '400' },
} as const;
export type TextVariant = keyof typeof typography;

/** Min-width breakpoints, in dp / CSS px. */
export const breakpoints = {
  sm: 0,
  md: 640,
  lg: 1024,
  xl: 1280,
} as const;
export type Breakpoint = keyof typeof breakpoints;

export const layout = {
  /** Max width of readable page content. */
  contentMaxWidth: 760,
  /** Width of the sidebar on wide screens. */
  sidebarWidth: 240,
  /** Minimum touch target (Apple HIG 44pt / Material 48dp). */
  minHitSize: 44,
} as const;

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  layout: typeof layout;
}

export const makeTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radius,
  typography,
  layout,
});
