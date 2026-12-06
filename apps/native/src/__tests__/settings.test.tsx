import { getThemeColor, getThemeCustomColors, getThemePreference } from '@repo/db';
import { accents, palettes, useTheme } from '@repo/ui';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import SettingsScreen from '@/app/settings';
import { database } from '@/db/database';
import { renderWithProviders } from '@/test/render';

function SchemeProbe() {
  const { scheme, color, colors } = useTheme();
  return (
    <>
      <Text testID="scheme">{scheme}</Text>
      <Text testID="color">{color}</Text>
      <Text testID="accent">{colors.accent}</Text>
      <Text testID="background">{colors.background}</Text>
      <Text testID="text">{colors.text}</Text>
    </>
  );
}

describe('Settings screen', () => {
  it('switches theme immediately and persists the preference', async () => {
    await renderWithProviders(
      <>
        <SettingsScreen />
        <SchemeProbe />
      </>,
    );

    await fireEvent.press(await screen.findByRole('radio', { name: 'Dark' }));
    expect(screen.getByTestId('scheme')).toHaveTextContent('dark');
    await waitFor(async () => expect(await getThemePreference(database)).toBe('dark'));

    await fireEvent.press(screen.getByRole('radio', { name: 'Light' }));
    expect(screen.getByTestId('scheme')).toHaveTextContent('light');
    await waitFor(async () => expect(await getThemePreference(database)).toBe('light'));
  });

  it('keeps a separate highlight color for light and dark, and persists both', async () => {
    await renderWithProviders(
      <>
        <SettingsScreen />
        <SchemeProbe />
      </>,
    );

    await fireEvent.press(await screen.findByRole('radio', { name: 'Light' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Blue' }));
    expect(screen.getByTestId('color')).toHaveTextContent('blue');
    expect(screen.getByTestId('accent')).toHaveTextContent(accents.blue.light.accent);

    // Dark mode is untouched, and gets its own pick.
    await fireEvent.press(screen.getByRole('radio', { name: 'Dark' }));
    expect(screen.getByTestId('color')).toHaveTextContent('green');
    await fireEvent.press(screen.getByRole('radio', { name: 'Orange' }));
    expect(screen.getByTestId('accent')).toHaveTextContent(accents.orange.dark.accent);

    await fireEvent.press(screen.getByRole('radio', { name: 'Light' }));
    expect(screen.getByTestId('color')).toHaveTextContent('blue');
    await waitFor(async () =>
      expect(await getThemeColor(database)).toEqual({ light: 'blue', dark: 'orange' }),
    );
  });

  it('accepts a custom hex highlight color per mode', async () => {
    await renderWithProviders(
      <>
        <SettingsScreen />
        <SchemeProbe />
      </>,
    );

    await fireEvent.press(await screen.findByRole('radio', { name: 'Light' }));
    await fireEvent.changeText(screen.getByLabelText('Highlight color hex'), '#0a84ff');
    expect(screen.getByTestId('color')).toHaveTextContent('#0A84FF');
    expect(screen.getByTestId('accent')).toHaveTextContent('#0A84FF');
    expect(screen.getByRole('radio', { name: 'Custom' })).toBeTruthy();
    await waitFor(async () =>
      expect(await getThemeColor(database)).toMatchObject({ light: '#0A84FF' }),
    );

    // A very dark pick for dark mode is lifted so it stays visible.
    await fireEvent.press(screen.getByRole('radio', { name: 'Dark' }));
    await fireEvent.changeText(screen.getByLabelText('Highlight color hex'), '#101010');
    expect(screen.getByTestId('color')).toHaveTextContent('#101010');
    expect(screen.getByTestId('accent')).not.toHaveTextContent('#101010');
  });

  it('edits background and text per mode, and resets them', async () => {
    await renderWithProviders(
      <>
        <SettingsScreen />
        <SchemeProbe />
      </>,
    );

    await fireEvent.press(await screen.findByRole('radio', { name: 'Dark' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Navy' }));
    expect(screen.getByTestId('background')).toHaveTextContent('#0F172A');

    await fireEvent.changeText(screen.getByLabelText('Text hex color'), '#ffeedd');
    expect(screen.getByTestId('text')).toHaveTextContent('#FFEEDD');
    await waitFor(async () =>
      expect(await getThemeCustomColors(database)).toEqual({
        dark: { background: '#0F172A', foreground: '#FFEEDD' },
      }),
    );

    // Light mode keeps its own (default) colors.
    await fireEvent.press(screen.getByRole('radio', { name: 'Light' }));
    expect(screen.getByTestId('background')).toHaveTextContent(palettes.light.background);

    await fireEvent.press(screen.getByRole('radio', { name: 'Dark' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('background')).toHaveTextContent(palettes.dark.background);
    expect(screen.getByTestId('color')).toHaveTextContent('green');
    await waitFor(async () => expect(await getThemeCustomColors(database)).toEqual({}));
  });

  it('asks for confirmation before clearing data', async () => {
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(await screen.findByRole('button', { name: /Clear all data/ }));
    expect(await screen.findByText('Clear all data?')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByText('Clear all data?')).toBeNull());
  });
});
