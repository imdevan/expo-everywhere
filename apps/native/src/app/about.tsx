import Ionicons from '@expo/vector-icons/Ionicons';
import { Card, Grid, ListItem, Page, Row, Section, Stack, Text, useTheme } from '@repo/ui';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet } from 'react-native';

import { type AppInfo, getAppInfo } from '@/lib/app-info';
import { platformKind } from '@/lib/platform';

const SOURCE_URL = 'https://github.com/your-org/expo-everywhere';

const stack = [
  { name: 'Expo', role: 'Native runtime & tooling', url: 'https://expo.dev' },
  {
    name: 'Expo Router',
    role: 'File-based navigation',
    url: 'https://docs.expo.dev/router/introduction/',
  },
  { name: 'WatermelonDB', role: 'Reactive offline database', url: 'https://watermelondb.dev' },
  { name: 'Turborepo', role: 'Monorepo task runner', url: 'https://turborepo.com' },
  { name: 'Tauri', role: 'Desktop shell', url: 'https://tauri.app' },
] as const;

const platformLabel = { ios: 'iOS', android: 'Android', desktop: 'Desktop (Tauri)', web: 'Web' };

export default function AboutScreen() {
  const { colors, radius } = useTheme();
  const [info, setInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    getAppInfo().then(setInfo, () => setInfo(null));
  }, []);

  return (
    <Page title="About">
      <Card padding={6}>
        <Row gap={4}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={[styles.icon, { borderRadius: radius.lg }]}
            accessibilityIgnoresInvertColors
            accessible={false}
          />
          <Stack gap={1} flex={1}>
            <Text variant="heading">{info?.name ?? 'Counter'}</Text>
            <Text color="textMuted">
              A fully offline Expo template for iOS, Android, Desktop, and Web. The counter demonstrates
              reactive, persistent storage with WatermelonDB.
            </Text>
          </Stack>
        </Row>
      </Card>

      <Section title="Version" variant="list">
        <ListItem title="Version" right={<Text color="textMuted">{info?.version ?? '—'}</Text>} />
        <ListItem title="Build" right={<Text color="textMuted">{info?.build ?? '—'}</Text>} />
        <ListItem
          title="Platform"
          right={
            <Text color="textMuted">{`${platformLabel[platformKind()]} · ${Platform.OS}`}</Text>
          }
        />
      </Section>

      <Section title="Built with">
        <Grid columns={{ base: 1, md: 2 }} gap={2}>
          {stack.map((s) => (
            <ListItem
              key={s.name}
              title={s.name}
              subtitle={s.role}
              accessibilityHint="Opens the website"
              right={<Ionicons name="open-outline" size={16} color={colors.textSubtle} />}
              onPress={() => Linking.openURL(s.url)}
            />
          ))}
        </Grid>
      </Section>

      <Section title="License" variant="list">
        <ListItem
          title="Source code"
          subtitle={SOURCE_URL.replace('https://', '')}
          right={<Ionicons name="logo-github" size={18} color={colors.textMuted} />}
          onPress={() => Linking.openURL(SOURCE_URL)}
        />
        <ListItem title="MIT License" subtitle="Free to use, modify and distribute." />
        <ListItem
          title="Credits"
          subtitle="Open-source libraries listed above, under their own licenses. Icons: Ionicons (MIT)."
        />
      </Section>
    </Page>
  );
}

const styles = StyleSheet.create({
  icon: { width: 64, height: 64 },
});
