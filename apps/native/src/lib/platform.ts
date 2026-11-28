import { Platform } from 'react-native';

export type PlatformKind = 'ios' | 'android' | 'desktop' | 'web';

/** True when running inside the Tauri desktop webview. */
export const isTauri = (): boolean =>
  Platform.OS === 'web' && typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export function platformKind(): PlatformKind {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'android') return 'android';
  return isTauri() ? 'desktop' : 'web';
}

export const isNative = Platform.OS === 'ios' || Platform.OS === 'android';
