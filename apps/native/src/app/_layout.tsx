import { Button, Page, Text, ThemeProvider } from '@repo/ui';
import { type ErrorBoundaryProps, SplashScreen } from 'expo-router';
import { useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppShell } from '@/components/AppShell';
import { ThemeChrome } from '@/components/ThemeChrome';
import { WebAppLifecycle } from '@/components/WebAppLifecycle';
import { AppProviders } from '@/providers/AppProviders';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hideSplash = useCallback(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <AppProviders onReady={hideSplash}>
      <ThemeChrome />
      <WebAppLifecycle />
      <AppShell />
    </AppProviders>
  );
}

/** Catches render errors anywhere in the app. Self-contained: providers may be what failed. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Page title="Something went wrong" subtitle="The app hit an unexpected error.">
          <Text variant="mono" color="textMuted" selectable>
            {error.message}
          </Text>
          <Button label="Try again" onPress={retry} />
        </Page>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
