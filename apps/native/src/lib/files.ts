import { isTauri } from './platform';

export interface SaveResult {
  /** False when the user cancelled the save dialog. */
  saved: boolean;
}

export interface PickedFile {
  name: string;
  text: string;
}

const jsonFilter = [{ name: 'JSON backup', extensions: ['json'] }];

/**
 * Web + desktop. In Tauri, uses the native save dialog and fs plugin;
 * in a browser, triggers a Blob download. (`files.native.ts` handles iOS/Android.)
 */
export async function saveTextFile(name: string, contents: string): Promise<SaveResult> {
  if (isTauri()) {
    const [{ save }, { writeTextFile }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/plugin-fs'),
    ]);
    const path = await save({ defaultPath: name, filters: jsonFilter });
    if (!path) return { saved: false };
    await writeTextFile(path, contents);
    return { saved: true };
  }

  const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { saved: true };
}

export async function pickTextFile(): Promise<PickedFile | null> {
  if (isTauri()) {
    const [{ open }, { readTextFile }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/plugin-fs'),
    ]);
    const path = await open({ multiple: false, directory: false, filters: jsonFilter });
    if (typeof path !== 'string') return null;
    return { name: path.split(/[\\/]/).pop() ?? path, text: await readTextFile(path) };
  }

  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      file.text().then((text) => resolve({ name: file.name, text }), reject);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}
