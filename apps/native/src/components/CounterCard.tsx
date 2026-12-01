import { Button, Card, Row, Stack, Text, useTheme } from '@repo/ui';
import { useLayoutEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { tap } from '@/lib/haptics';

export interface CounterCardProps {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function CounterCard({ value, onIncrement, onDecrement }: CounterCardProps) {
  const { colors } = useTheme();
  const previous = useRef(value);
  const direction = value >= previous.current ? 'up' : 'down';
  previous.current = value;

  // Animate one persistent view instead of remounting it per value: a remount
  // paints one frame at full opacity before an `entering` animation starts,
  // which flickers on web/Tauri.
  const progress = useSharedValue(1);
  const offset = useSharedValue(0);
  const isFirst = useRef(true);
  useLayoutEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    progress.value = 0;
    offset.value = direction === 'up' ? 25 : -25;
    progress.value = withTiming(1, { duration: 320 });
    // Heavy, well-damped spring: slow to start, settles without bouncing.
    offset.value = withSpring(0, { mass: 1.4, stiffness: 120, damping: 22 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: offset.value }],
  }));

  return (
    <Card padding={6}>
      <Stack gap={6} align="center">
        <Text variant="overline" color="textMuted">
          Current count
        </Text>

        <View
          style={styles.valueBox}
          accessible
          accessibilityRole="text"
          accessibilityLabel={`Count: ${value}`}
          accessibilityLiveRegion="polite"
        >
          <Animated.View style={animatedStyle}>
            <Text
              variant="display"
              tabular
              align="center"
              style={{ color: value < 0 ? colors.danger : colors.text }}
            >
              {value}
            </Text>
          </Animated.View>
        </View>

        <Row gap={4} style={styles.buttons}>
          <Button
            label="−1"
            accessibilityLabel="Decrease by one"
            variant="secondary"
            size="xl"
            style={styles.button}
            onPress={() => {
              tap('light');
              onDecrement();
            }}
          />
          <Button
            label="+1"
            accessibilityLabel="Increase by one"
            variant="primary"
            size="xl"
            style={styles.button}
            onPress={() => {
              tap('medium');
              onIncrement();
            }}
          />
        </Row>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  valueBox: { minHeight: 112, justifyContent: 'center', overflow: 'hidden', alignSelf: 'stretch' },
  buttons: { alignSelf: 'stretch' },
  button: { flex: 1 },
});
