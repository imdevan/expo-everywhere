import {
  exportData,
  exportFileName,
  ImportError,
  importData,
  parseImport,
  serializeExport,
} from '@repo/db';
import { useDatabase } from '@repo/db/react';
import { useState } from 'react';

import { pickTextFile, saveTextFile } from '@/lib/files';
import { useDataActions } from '@/providers/DataProvider';
import { useToast } from '@/providers/ToastProvider';

type Busy = 'export' | 'import' | 'clear' | null;

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Export / import / clear, with platform file handling and user feedback. */
export function useDataManagement() {
  const db = useDatabase();
  const toast = useToast();
  const { clearAll } = useDataActions();
  const [busy, setBusy] = useState<Busy>(null);

  async function run(kind: Exclude<Busy, null>, work: () => Promise<void>) {
    setBusy(kind);
    try {
      await work();
    } finally {
      setBusy(null);
    }
  }

  const exportToFile = () =>
    run('export', async () => {
      try {
        const envelope = await exportData(db);
        const { saved } = await saveTextFile(exportFileName(), serializeExport(envelope));
        if (saved) toast('Data exported', 'success');
      } catch (e) {
        toast(`Export failed: ${message(e)}`, 'error');
      }
    });

  const importFromFile = () =>
    run('import', async () => {
      try {
        const file = await pickTextFile();
        if (!file) return;
        const envelope = parseImport(file.text);
        await importData(db, envelope);
        const n = envelope.tables.counter_events.length;
        toast(`Imported ${n} ${n === 1 ? 'event' : 'events'} from ${file.name}`, 'success');
      } catch (e) {
        toast(e instanceof ImportError ? e.message : `Import failed: ${message(e)}`, 'error');
      }
    });

  const clear = () =>
    run('clear', async () => {
      try {
        await clearAll();
        toast('All data cleared', 'success');
      } catch (e) {
        toast(`Couldn't clear data: ${message(e)}`, 'error');
      }
    });

  return { busy, exportToFile, importFromFile, clear };
}
