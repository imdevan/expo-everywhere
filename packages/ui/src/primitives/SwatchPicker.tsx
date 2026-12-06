import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface SwatchPickerProps<T extends string> {
  value: T;
  options: readonly { value: T; label: string; color: string }[];
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  /** Color of the selected ring. Defaults to the swatch's own color. */
  ringColor?: string;
  /** Total slots in the row; unused ones stay empty (e.g. room for a custom color). */
  slots?: number;
}

const SWATCH = 28;
const RING = 3;

/** A row of color swatches that behaves like a radio group. */
export function SwatchPicker<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  ringColor,
  slots,
}: SwatchPickerProps<T>) {
  const { colors, layout } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.row}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="radio"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected, checked: selected }}
            onPress={() => onChange(opt.value)}
            style={({ pressed }) => [
              styles.hit,
              {
                minHeight: layout.minHitSize,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.ring,
                {
                  borderColor: selected ? (ringColor ?? opt.color) : 'transparent',
                  width: SWATCH + RING * 4,
                  height: SWATCH + RING * 4,
                },
              ]}
            >
              <View
                style={{
                  width: SWATCH,
                  height: SWATCH,
                  borderRadius: SWATCH / 2,
                  backgroundColor: opt.color,
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: colors.borderStrong,
                }}
              />
            </View>
          </Pressable>
        );
      })}
      {Array.from({ length: Math.max(0, (slots ?? 0) - options.length) }, (_, i) => (
        <View key={`empty-${i}`} style={styles.hit} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  // Hit areas share the row evenly, so six swatches always fit on one line.
  hit: { flex: 1, maxWidth: 52, alignItems: 'center', justifyContent: 'center' },
  ring: {
    borderWidth: 2,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
