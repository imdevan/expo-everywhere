import { counters, DEFAULT_COUNTER_ID } from '@repo/db';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import CounterScreen from '@/app/index';
import { database } from '@/db/database';
import { renderWithProviders } from '@/test/render';

describe('Counter screen', () => {
  it('increments and decrements, persisting to the database', async () => {
    await renderWithProviders(<CounterScreen />);

    const plus = await screen.findByLabelText('Increase by one');
    expect(screen.getByLabelText('Count: 0')).toBeTruthy();

    await fireEvent.press(plus);
    await screen.findByLabelText('Count: 1');
    await fireEvent.press(plus);
    await screen.findByLabelText('Count: 2');
    await fireEvent.press(screen.getByLabelText('Decrease by one'));
    await screen.findByLabelText('Count: 1');

    await waitFor(async () => {
      const counter = await counters(database).find(DEFAULT_COUNTER_ID);
      expect(counter.value).toBe(1);
      expect(await counter.events.fetchCount()).toBe(3);
    });
  });
});
