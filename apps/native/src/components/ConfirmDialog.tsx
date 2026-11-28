import { Button, Row, Stack, Text, useTheme } from '@repo/ui';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Themed, cross-platform confirmation dialog (native Alert can't be themed on web/desktop). */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  destructive,
  busy,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityLabel="Dismiss"
          accessibilityRole="button"
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surfaceRaised,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing[6],
            },
          ]}
        >
          <Stack gap={5}>
            <Stack gap={2}>
              <Text variant="heading">{title}</Text>
              <Text color="textMuted">{message}</Text>
            </Stack>
            <Row gap={3} justify="flex-end">
              <Button label="Cancel" variant="ghost" onPress={onCancel} disabled={busy} />
              <Button
                label={confirmLabel}
                variant={destructive ? 'destructive' : 'primary'}
                onPress={onConfirm}
                loading={busy}
              />
            </Row>
          </Stack>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: {
    width: '100%',
    maxWidth: 420,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
  },
});
