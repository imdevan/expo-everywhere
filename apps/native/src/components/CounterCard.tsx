import { Button, Card, Row, Stack, Text, useTheme } from '@repo/ui';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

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
          <Animated.View
            key={value}
            entering={(direction === 'up' ? FadeInDown : FadeInUp).duration(160).springify()}
          >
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
