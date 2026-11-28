import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { PickedFile, SaveResult } from './files';

/** Writes the export to the cache dir and opens the system share sheet. */
export async function saveTextFile(name: string, contents: string): Promise<SaveResult> {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(contents);
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    UTI: 'public.json',
    dialogTitle: 'Export data',
  });
  return { saved: true };
}

export async function pickTextFile(): Promise<PickedFile | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const text = await new File(asset.uri).text();
  return { name: asset.name, text };
}
