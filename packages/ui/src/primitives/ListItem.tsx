import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

export interface ListItemProps {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  /** Renders a chevron, signalling navigation. */
  chevron?: boolean;
}

export function ListItem({
  title,
  subtitle,
  left,
  right,
  onPress,
  destructive,
  disabled,
  accessibilityHint,
  chevron,
}: ListItemProps) {
  const { colors, spacing, layout } = useTheme();
  const content = (
    <>
      {left ? <View style={styles.left}>{left}</View> : null}
      <View style={styles.body}>
        <Text variant="body" color={destructive ? 'danger' : 'text'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {chevron ? (
        <Text variant="heading" color="textSubtle" accessibilityElementsHidden>
          ›
        </Text>
      ) : null}
    </>
  );

  const rowStyle = {
    minHeight: layout.minHitSize + 8,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    gap: spacing[3],
  };

  if (!onPress) {
    return <View style={[styles.row, rowStyle]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        rowStyle,
        {
          backgroundColor: pressed ? colors.surfacePressed : 'transparent',
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  left: { width: 28, alignItems: 'center' },
  body: { flex: 1, gap: 2 },
});
