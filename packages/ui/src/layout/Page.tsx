import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../primitives/Text';
import { useTheme } from '../theme/ThemeProvider';
import type { SpacingToken } from '../theme/tokens';
import { type Responsive, useResponsive } from './responsive';

export interface PageProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  /** Scroll the content (default) or fill the screen (e.g. for centered layouts). */
  scroll?: boolean;
  /** Max content width in dp; `false` for full-bleed. */
  maxWidth?: number | false;
  padding?: Responsive<SpacingToken>;
  gap?: Responsive<SpacingToken>;
  /** Safe-area edges to inset. The tab bar/sidebar handles the rest. */
  edges?: Edge[];
}

/**
 * Top-level screen container: safe area, background, optional scroll,
 * centered max-width column and consistent responsive padding.
 */
export function Page({
  title,
  subtitle,
  children,
  scroll = true,
  maxWidth,
  padding = { base: 4, md: 8 },
  gap = { base: 6, md: 8 },
  edges = ['top', 'left', 'right'],
}: PageProps) {
  const theme = useTheme();
  const pad = theme.spacing[useResponsive(padding)];
  const g = theme.spacing[useResponsive(gap)];
  const width = maxWidth === undefined ? theme.layout.contentMaxWidth : maxWidth;

  const inner = (
    <View
      style={[
        styles.column,
        { padding: pad, gap: g, maxWidth: width === false ? undefined : width },
        !scroll && styles.fill,
      ]}
    >
      {title ? (
        <View style={{ gap: theme.spacing[1] }}>
          <Text variant="title">{title}</Text>
          {subtitle ? (
            <Text variant="body" color="textMuted">
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  );

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
        >
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  column: { width: '100%', alignSelf: 'center' },
});
