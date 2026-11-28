import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { AppProviders } from '@/providers/AppProviders';

/** Renders UI inside the real app providers, backed by an in-memory database. */
export function renderWithProviders(ui: ReactElement) {
  return render(<AppProviders>{ui}</AppProviders>);
}
