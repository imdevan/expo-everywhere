import type { ConfigContext, ExpoConfig } from 'expo/config';

import rootPackage from '../../package.json';
import app from './app.identity.json';

/**
 * Version comes from the root package.json — the single source of truth
 * shared with the Tauri app. Bump it with `bun run version:set <x.y.z>`.
 */
const version = rootPackage.version;
const [major = 0, minor = 0, patch = 0] = version.split('.').map(Number);
const buildNumber = major * 10000 + minor * 100 + patch;

// Production builds are fully offline: no INTERNET permission on Android.
// Dev builds keep it so the dev client can reach Metro.
const isProduction = process.env.EAS_BUILD_PROFILE === 'production';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: app.name,
  slug: app.slug,
  scheme: app.scheme,
  version,
  orientation: 'default',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: app.bundleId,
    buildNumber: String(buildNumber),
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: app.bundleId,
    versionCode: buildNumber,
    adaptiveIcon: {
      backgroundColor: '#E3F5EA',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: true,
    blockedPermissions: isProduction ? ['android.permission.INTERNET'] : [],
  },
  web: {
    // SPA output so the Tauri desktop app can load a single index.html.
    output: 'single',
    favicon: './assets/images/favicon.png',
    bundler: 'metro',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 96,
        backgroundColor: '#F7F7F5',
        dark: { image: './assets/images/splash-icon.png', backgroundColor: '#0C0D0F' },
      },
    ],
    'expo-sharing',
    'expo-document-picker',
    [
      'expo-build-properties',
      {
        ios: { deploymentTarget: '16.4' },
        android: { packagingOptions: { pickFirst: ['**/libc++_shared.so'] } },
      },
    ],
    ['./plugins/withWatermelonDB', { android: { jsi: true } }],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    eas: { projectId: process.env.EAS_PROJECT_ID },
  },
});
