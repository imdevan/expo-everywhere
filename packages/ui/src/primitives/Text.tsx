import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import type { Palette, TextVariant } from '../theme/tokens';

type TextColor =
  | 'text'
  | 'textMuted'
  | 'textSubtle'
  | 'accent'
  | 'danger'
  | 'onAccent'
  | 'onDanger';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  align?: TextStyle['textAlign'];
  /** Use tabular (fixed-width) digits — keeps changing numbers from jittering. */
  tabular?: boolean;
}

const headingVariants: TextVariant[] = ['title', 'heading'];

export function Text({
  variant = 'body',
  color = 'text',
  align,
  tabular,
  style,
  ...rest
}: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      accessibilityRole={headingVariants.includes(variant) ? 'header' : undefined}
      maxFontSizeMultiplier={variant === 'display' ? 1.2 : 1.8}
      style={[
        theme.typography[variant] as TextStyle,
        { color: theme.colors[color as keyof Palette] as string },
        align ? { textAlign: align } : null,
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
      {...rest}
    />
  );
}
