import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors, radius, layout } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: colors.surfacePressed, borderRadius: radius.md }]}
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
            style={[
              styles.segment,
              {
                minHeight: layout.minHitSize - 8,
                borderRadius: radius.sm,
                backgroundColor: selected ? colors.surfaceRaised : 'transparent',
              },
              selected && styles.selectedShadow,
            ]}
          >
            <Text variant="label" color={selected ? 'text' : 'textMuted'}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 3, gap: 3 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  selectedShadow: {
    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
  },
});
