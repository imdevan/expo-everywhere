import { Button, Page, Text } from '@repo/ui';
import { router, usePathname } from 'expo-router';

export default function NotFound() {
  const path = usePathname();
  return (
    <Page title="Page not found">
      <Text color="textMuted">
        Nothing lives at <Text variant="mono">{path}</Text>.
      </Text>
      <Button label="Back to the counter" variant="secondary" onPress={() => router.replace('/')} />
    </Page>
  );
}
