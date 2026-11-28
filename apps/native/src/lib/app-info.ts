import * as Application from 'expo-application';
import Constants from 'expo-constants';

import { isTauri } from './platform';

export interface AppInfo {
  name: string;
  version: string;
  build: string | null;
}

/** Version/build from the native binary, the Tauri bundle, or the Expo config. */
export async function getAppInfo(): Promise<AppInfo> {
  const fallbackName = Constants.expoConfig?.name ?? 'App';
  const fallbackVersion = Constants.expoConfig?.version ?? '0.0.0';

  if (isTauri()) {
    const { getName, getVersion, getTauriVersion } = await import('@tauri-apps/api/app');
    const [name, version, tauri] = await Promise.all([getName(), getVersion(), getTauriVersion()]);
    return { name, version, build: `Tauri ${tauri}` };
  }

  return {
    name: Application.applicationName ?? fallbackName,
    version: Application.nativeApplicationVersion ?? fallbackVersion,
    build: Application.nativeBuildVersion,
  };
}
