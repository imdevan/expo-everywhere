import { clearAllData, type Database, getOrCreateDefaultCounter } from '@repo/db';
import { DatabaseProvider } from '@repo/db/react';
import { useTheme } from '@repo/ui';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

interface DataContextValue {
  /** Wipes the database (keeping the theme) and re-seeds. */
  clearAll: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

/**
 * Provides the database and guarantees the default counter exists before
 * rendering children. During a full reset it unmounts the UI, because
 * WatermelonDB requires that nothing is observing the database while it resets.
 */
export function DataProvider({
  database,
  children,
  onReady,
}: {
  database: Database;
  children: ReactNode;
  onReady?: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    getOrCreateDefaultCounter(database)
      .then(() => setReady(true))
      .catch((e) => console.error('[db] failed to seed', e))
      .finally(() => onReady?.());
  }, [database, onReady]);

  const clearAll = useCallback(async () => {
    setResetting(true);
    // Let React unmount observers before resetting.
    await new Promise((r) => setTimeout(r, 50));
    try {
      await clearAllData(database);
    } finally {
      setResetting(false);
    }
  }, [database]);

  return (
    <DatabaseProvider database={database}>
      <DataContext.Provider value={{ clearAll }}>
        {ready && !resetting ? children : <Loading />}
      </DataContext.Provider>
    </DatabaseProvider>
  );
}

function Loading() {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
      }}
    >
      <ActivityIndicator color={colors.textMuted} />
    </View>
  );
}

export function useDataActions() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useDataActions must be used inside <DataProvider>');
  return ctx;
}
