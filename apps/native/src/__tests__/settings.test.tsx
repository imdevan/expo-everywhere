import { getThemePreference } from '@repo/db';
import { useTheme } from '@repo/ui';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import SettingsScreen from '@/app/settings';
import { database } from '@/db/database';
import { renderWithProviders } from '@/test/render';

function SchemeProbe() {
  const { scheme } = useTheme();
  return <Text testID="scheme">{scheme}</Text>;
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

  it('asks for confirmation before clearing data', async () => {
    await renderWithProviders(<SettingsScreen />);

    await fireEvent.press(await screen.findByRole('button', { name: /Clear all data/ }));
    expect(await screen.findByText('Clear all data?')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByText('Clear all data?')).toBeNull());
  });
});
