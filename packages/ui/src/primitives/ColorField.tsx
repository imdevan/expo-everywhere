import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { normalizeHex } from '../theme/color';
import { useTheme } from '../theme/ThemeProvider';

export interface ColorFieldProps {
  /** Current color as `#RRGGBB`. */
  value: string;
  /** Called with a normalized `#RRGGBB` once the input holds a valid color. */
  onChange: (value: string) => void;
  accessibilityLabel: string;
}

/**
 * Hex color input with a live preview swatch. Commits as soon as six hex
 * digits are typed, and on blur/submit for the `#abc` shorthand.
 */
export function ColorField({ value, onChange, accessibilityLabel }: ColorFieldProps) {
  const { colors, radius, spacing, typography, layout } = useTheme();
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const parsed = normalizeHex(draft);
  const invalid = draft.trim() !== '' && !parsed;

  const commit = () => {
    if (parsed && parsed !== value) onChange(parsed);
    else setDraft(value);
  };

  return (
    <View
      style={[
        styles.field,
        {
          minHeight: layout.minHitSize,
          gap: spacing[2],
          paddingHorizontal: spacing[2],
          borderRadius: radius.md,
          borderColor: invalid ? colors.danger : colors.borderStrong,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: radius.sm,
          backgroundColor: parsed ?? value,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.borderStrong,
        }}
      />
      <TextInput
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          const next = normalizeHex(text);
          // Only commit full 6-digit values while typing; "#abc" waits for blur.
          if (next && /^#?[0-9a-f]{6}$/i.test(text.trim()) && next !== value) onChange(next);
        }}
        onBlur={commit}
        onSubmitEditing={commit}
        accessibilityLabel={accessibilityLabel}
        autoCapitalize="characters"
        autoCorrect={false}
        spellCheck={false}
        maxLength={7}
        placeholder="#RRGGBB"
        placeholderTextColor={colors.textSubtle}
        style={[typography.mono, styles.input, { color: colors.text, paddingVertical: spacing[2] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, width: 150 },
  input: { flex: 1, minWidth: 0, outlineStyle: 'none' } as object,
});
