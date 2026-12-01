import { useEffect } from 'react';

import { isBrowser, registerServiceWorker, requestPersistentStorage } from '@/lib/pwa';
import { useToast } from '@/providers/ToastProvider';

/**
 * Browser-only lifecycle for the web app (renders nothing): offline service
 * worker with a "reload to update" prompt, and persistent storage so the
 * browser doesn't evict the IndexedDB database. A no-op on native and in Tauri.
 */
export function WebAppLifecycle() {
  const toast = useToast();

  useEffect(() => {
    if (!isBrowser()) return;
    requestPersistentStorage();
    registerServiceWorker((apply) => {
      toast('A new version is available.', 'info', {
        sticky: true,
        action: { label: 'Reload', onPress: apply },
      });
    });
  }, [toast]);

  return null;
}
