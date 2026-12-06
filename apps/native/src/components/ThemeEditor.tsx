import {
  accentSet,
  accents,
  Button,
  ColorField,
  colorPresets,
  contrastRatio,
  Divider,
  defaultThemeColor,
  isThemeColorPreset,
  palettes,
  type SchemeColors,
  Stack,
  SwatchPicker,
  Text,
  type ThemeColor,
  themeColorLabels,
  themeColors,
  useTheme,
  useThemePreference,
} from '@repo/ui';

import { tap } from '@/lib/haptics';

type Key = keyof SchemeColors;

// Five presets plus one slot kept free for a custom color, so a row never wraps.
const SLOTS = 6;

const fields: { key: Key; label: string }[] = [
  { key: 'background', label: 'Background' },
  { key: 'foreground', label: 'Text' },
];

/**
 * Highlight color, background and text for the active light/dark mode — each
 * mode keeps its own. Every other neutral (cards, borders, muted text) is
 * derived from background and text.
 */
export function ThemeEditor() {
  const { colors } = useTheme();
  const { scheme, color, setColor, setThemeColors, customColors, setCustomColors } =
    useThemePreference();
  const modeName = scheme === 'dark' ? 'Dark' : 'Light';
  const otherMode = scheme === 'dark' ? 'Light' : 'Dark';

  // Highlight color swatches, shown as they look in this mode.
  const colorOptions: { value: ThemeColor; label: string; color: string }[] = themeColors.map(
    (value) => ({ value, label: themeColorLabels[value], color: accents[value][scheme].accent }),
  );
  // A custom accent gets its own (selected) swatch after the presets.
  if (!isThemeColorPreset(color)) {
    colorOptions.push({ value: color, label: 'Custom', color: accentSet(color, scheme).accent });
  }

  const defaults: Required<SchemeColors> = {
    background: palettes[scheme].background,
    foreground: palettes[scheme].text,
  };
  const effective: Required<SchemeColors> = {
    background: colors.background,
    foreground: colors.text,
  };

  const swatchOptions = (key: Key) => {
    const opts = colorPresets[scheme][key].map((p) => ({
      value: p.color,
      label: p.label,
      color: p.color,
    }));
    const current = effective[key];
    if (!opts.some((o) => o.value.toLowerCase() === current.toLowerCase())) {
      opts.push({ value: current, label: 'Custom', color: current });
    }
    return opts;
  };

  const set = (key: Key, value: string) =>
    setCustomColors((prev) => {
      const next: SchemeColors = { ...prev[scheme] };
      // Picking the built-in default clears the override rather than pinning it.
      if (value === defaults[key]) delete next[key];
      else next[key] = value;
      const all = { ...prev };
      if (next.background || next.foreground) all[scheme] = next;
      else delete all[scheme];
      return all;
    });

  const customized = color !== defaultThemeColor || !!customColors[scheme];
  const lowContrast = contrastRatio(effective.background, effective.foreground) < 4.5;

  return (
    <Stack gap={4}>
      <Text variant="caption" color="textSubtle">
        Editing {modeName} mode. Switch Mode above to edit {otherMode}.
      </Text>

      <Stack gap={1}>
        <Text variant="label">Highlight color</Text>
        <SwatchPicker
          accessibilityLabel="Highlight color"
          slots={SLOTS}
          value={color}
          options={colorOptions}
          onChange={(next) => {
            tap('light');
            setColor(next);
          }}
        />
        <ColorField
          accessibilityLabel="Highlight color hex"
          value={isThemeColorPreset(color) ? colors.accent : color}
          // ColorField only reports normalized `#RRGGBB` values.
          onChange={(hex) => setColor(hex as ThemeColor)}
        />
      </Stack>

      <Divider />

      {fields.map(({ key, label }) => (
        <Stack key={key} gap={1}>
          <Text variant="label">{label}</Text>
          <SwatchPicker
            accessibilityLabel={`${label} color`}
            value={effective[key]}
            ringColor={colors.text}
            slots={SLOTS}
            options={swatchOptions(key)}
            onChange={(next) => {
              tap('light');
              set(key, next);
            }}
          />
          <ColorField
            accessibilityLabel={`${label} hex color`}
            value={effective[key]}
            onChange={(next) => set(key, next)}
          />
        </Stack>
      ))}

      <Stack direction="row" align="center" justify="space-between" gap={3}>
        <Text variant="caption" color={lowContrast ? 'danger' : 'textSubtle'} style={{ flex: 1 }}>
          {lowContrast
            ? 'Text may be hard to read on this background.'
            : 'Cards, borders and muted text follow the background and text colors.'}
        </Text>
        {customized ? (
          <Button
            label="Reset"
            variant="secondary"
            accessibilityHint={`Restores the default ${modeName.toLowerCase()} mode colors`}
            onPress={() => {
              tap('light');
              setThemeColors((prev) => ({ ...prev, [scheme]: defaultThemeColor }));
              setCustomColors((prev) => {
                const all = { ...prev };
                delete all[scheme];
                return all;
              });
            }}
          />
        ) : null}
      </Stack>
    </Stack>
  );
}
