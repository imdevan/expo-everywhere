import { Row, Text, useTheme } from '@repo/ui';
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ToastKind = 'success' | 'error' | 'info';

export interface ToastOptions {
  /** A button on the toast, e.g. "Reload". Pressing it also dismisses the toast. */
  action?: { label: string; onPress: () => void };
  /** Stay until the action is pressed instead of auto-dismissing. */
  sticky?: boolean;
}

interface Toast extends ToastOptions {
  id: number;
  kind: ToastKind;
  message: string;
}

type ShowToast = (message: string, kind?: ToastKind, options?: ToastOptions) => void;

const ToastContext = createContext<ShowToast | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nextId = useRef(0);

  const show = useCallback<ShowToast>((message, kind = 'info', options) => {
    clearTimeout(timer.current);
    setToast({ id: nextId.current++, kind, message, ...options });
    if (!options?.sticky) {
      timer.current = setTimeout(() => setToast(null), kind === 'error' ? 5000 : 3000);
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {toast ? <ToastView key={toast.id} toast={toast} onDismiss={dismiss} /> : null}
      </View>
    </ToastContext.Provider>
  );
}

function ToastView({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const { colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const dot = { success: colors.success, error: colors.danger, info: colors.focus }[toast.kind];
  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      exiting={FadeOutDown.duration(180)}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.toast,
        {
          bottom: insets.bottom + 88,
          backgroundColor: colors.surfaceRaised,
          borderColor: colors.borderStrong,
          borderRadius: radius.lg,
          paddingHorizontal: spacing[4],
          paddingVertical: spacing[3],
        },
      ]}
    >
      <Row gap={3}>
        <View style={[styles.dot, { backgroundColor: dot }]} />
        <Text variant="label" style={styles.message}>
          {toast.message}
        </Text>
        {toast.action ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              onDismiss();
              toast.action?.onPress();
            }}
          >
            <Text variant="label" color="accent">
              {toast.action.label}
            </Text>
          </Pressable>
        ) : null}
      </Row>
    </Animated.View>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: 480,
    marginHorizontal: 16,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  message: { flexShrink: 1 },
});
