import * as Haptics from 'expo-haptics';

import { isNative } from './platform';

/** Light tap feedback on iOS/Android; no-op on web and desktop. */
export function tap(kind: 'light' | 'medium' | 'warning' = 'light') {
  if (!isNative) return;
  if (kind === 'warning') {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } else {
    void Haptics.impactAsync(
      kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light,
    );
  }
}
