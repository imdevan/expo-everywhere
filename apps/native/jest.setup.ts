import 'react-native-gesture-handler/jestSetup';

// Use an in-memory LokiJS database instead of native SQLite in tests.
jest.mock('@/db/database', () => {
  const { makeTestDatabase } = jest.requireActual('@repo/db/testing');
  return { database: makeTestDatabase() };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Warning: 'warning' },
}));

// Minimal Reanimated stand-in: layout animations become plain Views.
jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual('react-native');
  const animation = () => {
    const chain: Record<string, unknown> = {};
    for (const m of ['duration', 'delay', 'springify', 'damping']) chain[m] = () => chain;
    return chain;
  };
  const presets = Object.fromEntries(
    ['FadeIn', 'FadeOut', 'FadeInUp', 'FadeInDown', 'FadeOutUp', 'FadeOutDown', 'ZoomIn'].map(
      (n) => [n, animation()],
    ),
  );
  const createAnimatedComponent = (c: unknown) => c;
  return {
    __esModule: true,
    default: { View, Text, createAnimatedComponent },
    createAnimatedComponent,
    useSharedValue: (value: unknown) => ({ value }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    withTiming: (value: unknown) => value,
    withSpring: (value: unknown) => value,
    ...presets,
  };
});

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
