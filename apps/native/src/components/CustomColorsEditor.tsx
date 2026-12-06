import {
  Button,
  ColorField,
  colorPresets,
  contrastRatio,
  palettes,
  type SchemeColors,
  Stack,
  SwatchPicker,
  Text,
  useTheme,
  useThemePreference,
} from '@repo/ui';

import { tap } from '@/lib/haptics';

type Key = keyof SchemeColors;

const fields: { key: Key; label: string }[] = [
  { key: 'background', label: 'Background' },
  { key: 'foreground', label: 'Text' },
];

/**
 * Background and text color pickers for the active light/dark mode. Every
 * other neutral (cards, borders, muted text) is derived from these two.
 */
export function CustomColorsEditor() {
  const { colors } = useTheme();
  const { scheme, customColors, setCustomColors } = useThemePreference();
  const defaults: Required<SchemeColors> = {
    background: palettes[scheme].background,
    foreground: palettes[scheme].text,
  };
  const effective: Required<SchemeColors> = {
    background: colors.background,
    foreground: colors.text,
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

  const lowContrast = contrastRatio(effective.background, effective.foreground) < 4.5;
  const modeName = scheme === 'dark' ? 'Dark' : 'Light';

  return (
    <Stack gap={4}>
      {fields.map(({ key, label }) => (
        <Stack key={key} gap={1}>
          <Text variant="label">{label}</Text>
          <SwatchPicker
            accessibilityLabel={`${label} color`}
            value={effective[key]}
            ringColor={colors.text}
            options={colorPresets[scheme][key].map((p) => ({
              value: p.color,
              label: p.label,
              color: p.color,
            }))}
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
            : `Applies to ${modeName} mode. Cards, borders and muted text follow these colors.`}
        </Text>
        {customColors[scheme] ? (
          <Button
            label="Reset"
            variant="secondary"
            onPress={() => {
              tap('light');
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
