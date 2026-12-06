import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export interface SwatchPickerProps<T extends string> {
  value: T;
  options: readonly { value: T; label: string; color: string }[];
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  /** Color of the selected ring. Defaults to the swatch's own color. */
  ringColor?: string;
}

const SWATCH = 30;
const RING = 3;

/** A row of color swatches that behaves like a radio group. */
export function SwatchPicker<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
  ringColor,
}: SwatchPickerProps<T>) {
  const { colors, spacing, layout } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, { gap: spacing[2] }]}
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
                minWidth: layout.minHitSize,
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
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  hit: { alignItems: 'center', justifyContent: 'center' },
  ring: {
    borderWidth: 2,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
