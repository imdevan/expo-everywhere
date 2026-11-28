import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Card } from '../primitives/Card';
import { Divider } from '../primitives/Divider';
import { Text } from '../primitives/Text';
import { useTheme } from '../theme/ThemeProvider';
import { Stack } from './Stack';

export interface SectionProps {
  title?: string;
  description?: string;
  /** Rendered to the right of the title. */
  action?: ReactNode;
  /**
   * `card` wraps children in a card; `list` also puts dividers between
   * them (for ListItems); `plain` renders children as-is.
   */
  variant?: 'card' | 'list' | 'plain';
  children: ReactNode;
}

/** A titled group of content. Nest freely inside Page, Grid, or Stack. */
export function Section({ title, description, action, variant = 'card', children }: SectionProps) {
  const { spacing } = useTheme();

  const header =
    title || description || action ? (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: spacing[1] }}>
        <View style={{ flex: 1, gap: 2 }}>
          {title ? (
            <Text variant="overline" color="textMuted" accessibilityRole="header">
              {title}
            </Text>
          ) : null}
          {description ? (
            <Text variant="caption" color="textSubtle">
              {description}
            </Text>
          ) : null}
        </View>
        {action}
      </View>
    ) : null;

  let body: ReactNode = children;
  if (variant === 'list') {
    const items = (Array.isArray(children) ? children : [children]).filter(Boolean);
    body = (
      <Card padding={0}>
        {items.map((child, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static list of rows
          <View key={i}>
            {i > 0 ? <Divider inset={spacing[4]} /> : null}
            {child}
          </View>
        ))}
      </Card>
    );
  } else if (variant === 'card') {
    body = <Card>{children}</Card>;
  }

  return (
    <Stack gap={2}>
      {header}
      {body}
    </Stack>
  );
}
