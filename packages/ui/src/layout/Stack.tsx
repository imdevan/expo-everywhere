import { Children, type ReactNode } from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import type { SpacingToken } from '../theme/tokens';
import { type Responsive, resolveResponsive, useBreakpoint } from './responsive';

export interface StackProps extends ViewProps {
  /** Gap between children, as a spacing token. */
  gap?: Responsive<SpacingToken>;
  direction?: Responsive<'column' | 'row'>;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  wrap?: boolean;
  flex?: number;
}

/** Vertical (default) or horizontal stack with token-based gaps. */
export function Stack({
  gap = 3,
  direction = 'column',
  align,
  justify,
  wrap,
  flex,
  style,
  ...rest
}: StackProps) {
  const { spacing } = useTheme();
  const { breakpoint } = useBreakpoint();
  return (
    <View
      style={[
        {
          flexDirection: resolveResponsive(direction, breakpoint),
          gap: spacing[resolveResponsive(gap, breakpoint)],
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? 'wrap' : 'nowrap',
          flex,
        },
        style,
      ]}
      {...rest}
    />
  );
}

/** Horizontal stack, vertically centered by default. */
export function Row({ align = 'center', ...rest }: Omit<StackProps, 'direction'>) {
  return <Stack direction="row" align={align} {...rest} />;
}

export interface GridProps extends ViewProps {
  /** Columns per breakpoint, e.g. `{ base: 1, md: 2, lg: 3 }`. */
  columns?: Responsive<number>;
  gap?: Responsive<SpacingToken>;
  children?: ReactNode;
}

/** Equal-width column grid that reflows across breakpoints. */
export function Grid({
  columns = { base: 1, md: 2 },
  gap = 4,
  style,
  children,
  ...rest
}: GridProps) {
  const { spacing } = useTheme();
  const { breakpoint } = useBreakpoint();
  const cols = Math.max(1, resolveResponsive(columns, breakpoint));
  const g = spacing[resolveResponsive(gap, breakpoint)];
  const items = Children.toArray(children);

  return (
    <View
      style={[
        { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -g / 2, rowGap: g },
        style,
      ]}
      {...rest}
    >
      {items.map((child, i) => (
        <View
          // biome-ignore lint/suspicious/noArrayIndexKey: children have no stable identity
          key={i}
          style={{ width: `${100 / cols}%`, paddingHorizontal: g / 2 }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
