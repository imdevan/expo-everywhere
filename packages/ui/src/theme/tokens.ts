import { Platform } from 'react-native';

import { contrastRatio, isHexColor, luminance, mix } from './color';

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

/** Selectable accent themes. Each one has its own light and dark variant. */
export const themeColors = ['green', 'blue', 'violet', 'orange', 'pink'] as const;
export type ThemeColorPreset = (typeof themeColors)[number];
/** A preset name, or a user-picked accent as `#RRGGBB`. */
export type ThemeColor = ThemeColorPreset | `#${string}`;
export const defaultThemeColor: ThemeColor = 'green';

/** Highlight color chosen separately for light and dark mode. */
export type ThemeColors = Record<ColorScheme, ThemeColor>;
export const defaultThemeColors: ThemeColors = {
  light: defaultThemeColor,
  dark: defaultThemeColor,
};

export const isThemeColorPreset = (v: unknown): v is ThemeColorPreset =>
  typeof v === 'string' && (themeColors as readonly string[]).includes(v);

export const isThemeColor = (v: unknown): v is ThemeColor => isThemeColorPreset(v) || isHexColor(v);

export const themeColorLabels: Record<ThemeColorPreset, string> = {
  green: 'Green',
  blue: 'Blue',
  violet: 'Violet',
  orange: 'Orange',
  pink: 'Pink',
};

type AccentKeys = 'accent' | 'accentPressed' | 'onAccent' | 'accentSoft';
/** Accent colors plus the four "active" heatmap steps (step 0 stays neutral). */
type AccentSet = Pick<Palette, AccentKeys> & { heat: readonly [string, string, string, string] };

export const accents: Record<ThemeColorPreset, Record<ColorScheme, AccentSet>> = {
  green: {
    light: {
      accent: '#1F9D55',
      accentPressed: '#17824A',
      onAccent: '#FFFFFF',
      accentSoft: '#E3F5EA',
      heat: ['#9BE9A8', '#40C463', '#30A14E', '#216E39'],
    },
    dark: {
      accent: '#3DD47A',
      accentPressed: '#2FB566',
      onAccent: '#06210F',
      accentSoft: '#12291B',
      heat: ['#0E4429', '#006D32', '#26A641', '#39D353'],
    },
  },
  blue: {
    light: {
      accent: '#2563EB',
      accentPressed: '#1D4ED8',
      onAccent: '#FFFFFF',
      accentSoft: '#E5EDFD',
      heat: ['#BFDBFE', '#60A5FA', '#2563EB', '#1E3A8A'],
    },
    dark: {
      accent: '#60A5FA',
      accentPressed: '#3B82F6',
      onAccent: '#0B1A33',
      accentSoft: '#14213A',
      heat: ['#172E5C', '#1E4FAF', '#3B82F6', '#7AB8FF'],
    },
  },
  violet: {
    light: {
      accent: '#7C3AED',
      accentPressed: '#6D28D9',
      onAccent: '#FFFFFF',
      accentSoft: '#F0E9FE',
      heat: ['#DDD6FE', '#A78BFA', '#7C3AED', '#4C1D95'],
    },
    dark: {
      accent: '#A78BFA',
      accentPressed: '#8B5CF6',
      onAccent: '#1B0E36',
      accentSoft: '#221A38',
      heat: ['#2E1B5C', '#4C2DA3', '#7C5CF0', '#B9A2FF'],
    },
  },
  orange: {
    light: {
      accent: '#EA580C',
      accentPressed: '#C2410C',
      onAccent: '#FFFFFF',
      accentSoft: '#FDEDE3',
      heat: ['#FED7AA', '#FB923C', '#EA580C', '#9A3412'],
    },
    dark: {
      accent: '#FB923C',
      accentPressed: '#F97316',
      onAccent: '#2B1203',
      accentSoft: '#2E1D12',
      heat: ['#4A220B', '#8A3A0E', '#E8650F', '#FFA559'],
    },
  },
  pink: {
    light: {
      accent: '#DB2777',
      accentPressed: '#BE185D',
      onAccent: '#FFFFFF',
      accentSoft: '#FCE7F3',
      heat: ['#FBCFE8', '#F472B6', '#DB2777', '#831843'],
    },
    dark: {
      accent: '#F472B6',
      accentPressed: '#EC4899',
      onAccent: '#2E0A1C',
      accentSoft: '#2D1524',
      heat: ['#4A1235', '#85205F', '#DB3F8E', '#FF9ACB'],
    },
  },
};

/**
 * Accent set for a highlight color in one scheme. Presets are hand-tuned; a custom
 * hex gets light and dark variants derived from it (nudged darker on light
 * backgrounds and lighter on dark ones when needed, so it stays visible).
 */
export function accentSet(
  color: ThemeColor,
  scheme: ColorScheme,
  bg: string = palettes[scheme].background,
): AccentSet {
  if (isThemeColorPreset(color)) return accents[color][scheme];
  const lum = luminance(color);
  const accent =
    scheme === 'light'
      ? lum > 0.55
        ? mix(color, '#000000', 0.35)
        : color
      : lum < 0.12
        ? mix(color, '#FFFFFF', 0.4)
        : color;
  const onAccent =
    contrastRatio(accent, '#FFFFFF') >= contrastRatio(accent, '#000000')
      ? '#FFFFFF'
      : mix(accent, '#000000', 0.85);
  return {
    accent,
    accentPressed: mix(accent, scheme === 'light' ? '#000000' : bg, 0.15),
    onAccent,
    accentSoft: mix(bg, accent, scheme === 'light' ? 0.12 : 0.15),
    heat:
      scheme === 'light'
        ? [mix(bg, accent, 0.3), mix(bg, accent, 0.6), accent, mix(accent, '#000000', 0.35)]
        : [mix(bg, accent, 0.3), mix(bg, accent, 0.55), mix(bg, accent, 0.8), accent],
  };
}

/**
 * Reads stored highlight colors. Accepts `{ light, dark }`, or a single color
 * (what older versions saved), which then applies to both modes.
 */
export function parseThemeColors(value: unknown): ThemeColors {
  if (isThemeColor(value)) return { light: value, dark: value };
  if (!value || typeof value !== 'object') return defaultThemeColors;
  const { light, dark } = value as Record<string, unknown>;
  return {
    light: isThemeColor(light) ? light : defaultThemeColor,
    dark: isThemeColor(dark) ? dark : defaultThemeColor,
  };
}

/** User-picked base colors for one scheme. Unset keys use the built-in palette. */
export interface SchemeColors {
  background?: string;
  foreground?: string;
}
/** User-picked base colors, kept separately for light and dark mode. */
export type CustomColors = Partial<Record<ColorScheme, SchemeColors>>;

/** Keeps only valid `#RRGGBB` values, so anything read from storage is safe to use. */
export function parseCustomColors(value: unknown): CustomColors {
  if (!value || typeof value !== 'object') return {};
  const out: CustomColors = {};
  for (const scheme of ['light', 'dark'] as const) {
    const entry = (value as Record<string, unknown>)[scheme];
    if (!entry || typeof entry !== 'object') continue;
    const { background, foreground } = entry as Record<string, unknown>;
    const clean: SchemeColors = {};
    if (isHexColor(background)) clean.background = background;
    if (isHexColor(foreground)) clean.foreground = foreground;
    if (clean.background || clean.foreground) out[scheme] = clean;
  }
  return out;
}

/**
 * Full palette for a color scheme: the highlight color's accents, plus — when the
 * user picked a custom background and/or text color — every neutral surface,
 * border and text tone derived from those two, so the whole UI stays consistent.
 */
export function makePalette(
  scheme: ColorScheme,
  color: ThemeColor = defaultThemeColor,
  custom?: SchemeColors,
): Palette {
  const base = palettes[scheme];
  const { heat, ...accent } = accentSet(color, scheme, custom?.background);
  const palette: Palette = { ...base, ...accent, heatmap: [base.heatmap[0], ...heat] };
  if (!custom?.background && !custom?.foreground) return palette;

  const bg = custom.background ?? base.background;
  const fg = custom.foreground ?? base.text;
  // Derive by how light the background actually is, not by the scheme name,
  // so a light background picked for dark mode still looks right.
  const lightBg = luminance(bg) > 0.4;
  const toward = (t: number) => mix(bg, fg, t);

  return {
    ...palette,
    background: bg,
    surface: lightBg ? mix(bg, '#FFFFFF', 0.7) : toward(0.035),
    surfaceRaised: lightBg ? mix(bg, '#FFFFFF', 0.7) : toward(0.065),
    surfacePressed: toward(lightBg ? 0.05 : 0.1),
    border: toward(lightBg ? 0.09 : 0.1),
    borderStrong: toward(lightBg ? 0.17 : 0.18),
    text: fg,
    textMuted: mix(fg, bg, 0.35),
    textSubtle: mix(fg, bg, 0.5),
    accentSoft: mix(bg, accent.accent, lightBg ? 0.12 : 0.15),
    dangerSoft: mix(bg, base.danger, lightBg ? 0.1 : 0.15),
    heatmap: [toward(0.08), ...heat],
  };
}

/** Suggested background and text colors for each scheme, shown as swatches in settings. */
export const colorPresets: Record<
  ColorScheme,
  Record<keyof SchemeColors, readonly { label: string; color: string }[]>
> = {
  light: {
    background: [
      { label: 'Default background', color: palettes.light.background },
      { label: 'White', color: '#FFFFFF' },
      { label: 'Paper', color: '#F6F1E7' },
      { label: 'Cool gray', color: '#EEF2F7' },
      { label: 'Lilac', color: '#F4EFFA' },
      { label: 'Sage', color: '#EBF2EC' },
    ],
    foreground: [
      { label: 'Default text', color: palettes.light.text },
      { label: 'Black', color: '#000000' },
      { label: 'Slate', color: '#1E293B' },
      { label: 'Cocoa', color: '#3B2A24' },
      { label: 'Pine', color: '#14281D' },
    ],
  },
  dark: {
    background: [
      { label: 'Default background', color: palettes.dark.background },
      { label: 'Black', color: '#000000' },
      { label: 'Graphite', color: '#1A1C21' },
      { label: 'Navy', color: '#0F172A' },
      { label: 'Espresso', color: '#1A1512' },
      { label: 'Forest', color: '#0E1712' },
    ],
    foreground: [
      { label: 'Default text', color: palettes.dark.text },
      { label: 'White', color: '#FFFFFF' },
      { label: 'Mist', color: '#E2E8F0' },
      { label: 'Cream', color: '#F5ECDD' },
      { label: 'Mint', color: '#D9F2E3' },
    ],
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
  /** Highlight color of the active scheme. */
  color: ThemeColor;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  layout: typeof layout;
}

export const makeTheme = (
  scheme: ColorScheme,
  themeColors: ThemeColors = defaultThemeColors,
  custom?: CustomColors,
): Theme => ({
  scheme,
  color: themeColors[scheme],
  colors: makePalette(scheme, themeColors[scheme], custom?.[scheme]),
  spacing,
  radius,
  typography,
  layout,
});
