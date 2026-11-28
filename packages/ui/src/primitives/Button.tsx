import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  StyleSheet,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'md' | 'lg' | 'xl';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const heights: Record<ButtonSize, number> = { md: 44, lg: 52, xl: 72 };

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  disabled,
  fullWidth,
  style,
  ...rest
}: ButtonProps) {
  const { colors, radius, spacing } = useTheme();
  const isDisabled = disabled || loading;

  const palette = {
    primary: {
      bg: colors.accent,
      pressed: colors.accentPressed,
      fg: 'onAccent',
      border: 'transparent',
    },
    secondary: {
      bg: colors.surface,
      pressed: colors.surfacePressed,
      fg: 'text',
      border: colors.border,
    },
    ghost: { bg: 'transparent', pressed: colors.surfacePressed, fg: 'text', border: 'transparent' },
    destructive: {
      bg: colors.danger,
      pressed: colors.danger,
      fg: 'onDanger',
      border: 'transparent',
    },
  } as const;
  const p = palette[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: heights[size],
          paddingHorizontal: size === 'xl' ? spacing[8] : spacing[5],
          borderRadius: size === 'xl' ? radius.xl : radius.md,
          backgroundColor: pressed ? p.pressed : p.bg,
          borderColor: p.border,
          opacity: isDisabled ? 0.5 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...rest}
    >
      {loading ? <ActivityIndicator color={colors[p.fg]} /> : icon}
      <Text variant={size === 'xl' ? 'title' : 'label'} color={p.fg}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  fullWidth: { alignSelf: 'stretch' },
});
