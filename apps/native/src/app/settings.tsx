import Ionicons from '@expo/vector-icons/Ionicons';
import {
  accentSet,
  accents,
  ColorField,
  Divider,
  isThemeColorPreset,
  ListItem,
  Page,
  Section,
  SegmentedControl,
  Stack,
  SwatchPicker,
  Text,
  type ThemeColor,
  type ThemePreference,
  themeColorLabels,
  themeColors,
  useTheme,
  useThemePreference,
} from '@repo/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { CustomColorsEditor } from '@/components/CustomColorsEditor';
import { useDataManagement } from '@/hooks/useDataManagement';
import { tap } from '@/lib/haptics';
import { isBrowser } from '@/lib/pwa';

const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const satisfies readonly { value: ThemePreference; label: string }[];

/** In a browser, data lives only in this browser's site storage — nudge people to back it up. */
const dataDescription = () =>
  isBrowser()
    ? 'Everything is stored in this browser only. Clearing site data or switching browsers loses it, so export a backup now and then.'
    : 'Everything is stored on this device only.';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { preference, setPreference, scheme, color, setColor } = useThemePreference();
  // Swatches show each color as it looks in the current light/dark mode.
  const colorOptions: { value: ThemeColor; label: string; color: string }[] = themeColors.map(
    (value) => ({ value, label: themeColorLabels[value], color: accents[value][scheme].accent }),
  );
  // A custom accent gets its own (selected) swatch after the presets.
  if (!isThemeColorPreset(color)) {
    colorOptions.push({ value: color, label: 'Custom', color: accentSet(color, scheme).accent });
  }
  const { busy, exportToFile, importFromFile, clear } = useDataManagement();
  const [confirmClear, setConfirmClear] = useState(false);

  const icon = (name: React.ComponentProps<typeof Ionicons>['name'], color = colors.textMuted) => (
    <Ionicons name={name} size={20} color={color} />
  );
  const spinner = (kind: typeof busy) =>
    busy === kind ? <ActivityIndicator color={colors.textMuted} /> : undefined;

  return (
    <Page title="Settings">
      <Section title="Mode" description="System follows your device's light/dark setting.">
        <SegmentedControl
          accessibilityLabel="Theme"
          value={preference}
          options={themeOptions}
          onChange={(next) => {
            tap('light');
            setPreference(next);
          }}
        />
      </Section>

      <Section
        title="Theme"
        description="Background and text are set separately for light and dark mode."
      >
        <Stack gap={4}>
          <Stack gap={1}>
            <Text variant="label">Theme color</Text>
            <SwatchPicker
              accessibilityLabel="Theme color"
              value={color}
              options={colorOptions}
              onChange={(next) => {
                tap('light');
                setColor(next);
              }}
            />
            <ColorField
              accessibilityLabel="Theme color hex"
              value={isThemeColorPreset(color) ? colors.accent : color}
              // ColorField only reports normalized `#RRGGBB` values.
              onChange={(hex) => setColor(hex as ThemeColor)}
            />
          </Stack>
          <Divider />
          <CustomColorsEditor />
        </Stack>
      </Section>

      <Section title="Data" description={dataDescription()} variant="list">
        <ListItem
          title="Export data"
          subtitle="Save a JSON backup of all counters and history"
          left={icon('share-outline')}
          right={spinner('export')}
          disabled={busy !== null}
          onPress={exportToFile}
        />
        <ListItem
          title="Import data"
          subtitle="Replace current data with a backup file"
          left={icon('download-outline')}
          right={spinner('import')}
          disabled={busy !== null}
          onPress={importFromFile}
        />
        <ListItem
          title="Clear all data"
          subtitle="Delete every counter and event"
          left={icon('trash-outline', colors.danger)}
          destructive
          disabled={busy !== null}
          accessibilityHint="Asks for confirmation"
          onPress={() => {
            tap('warning');
            setConfirmClear(true);
          }}
        />
      </Section>

      <Section variant="list">
        <ListItem
          title="About"
          left={icon('information-circle-outline')}
          chevron
          onPress={() => router.navigate('/about')}
        />
      </Section>

      <ConfirmDialog
        visible={confirmClear}
        title="Clear all data?"
        message="This permanently deletes your count and its history from this device. Export a backup first if you want to keep it."
        confirmLabel="Clear data"
        destructive
        busy={busy === 'clear'}
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          void clear();
        }}
      />
    </Page>
  );
}
