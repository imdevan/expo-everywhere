import { Platform } from 'react-native';

import { isTauri } from './platform';

/**
 * Browser-only (not Tauri, not native) PWA helpers for the GitHub Pages build.
 * See apps/web for the service worker and manifest, and docs/web.md.
 */

/** Inlined at build time: `/expo-everywhere` for the Pages export, `''` otherwise. */
const baseUrl = process.env.EXPO_BASE_URL ?? '';

/** True in a regular browser tab or installed PWA; false on native and in Tauri. */
export const isBrowser = (): boolean => Platform.OS === 'web' && !isTauri();

/** Only the `export:pages` build ships a service worker (apps/web generates `sw.js`). */
const hasServiceWorker = process.env.EXPO_PUBLIC_WEB_TARGET === 'pages';

/**
 * Registers the service worker that precaches the app for offline use.
 * `onUpdateReady` fires when a new deploy has been downloaded; call the
 * `apply` it receives to activate it and reload the page.
 */
export function registerServiceWorker(onUpdateReady: (apply: () => void) => void): void {
  if (!hasServiceWorker || __DEV__ || !isBrowser() || !('serviceWorker' in navigator)) return;

  let applying = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Fires on the very first install too (clients.claim) — only reload for an update.
    if (applying) window.location.reload();
  });

  const offer = (worker: ServiceWorker) =>
    onUpdateReady(() => {
      applying = true;
      worker.postMessage({ type: 'SKIP_WAITING' });
    });

  navigator.serviceWorker
    .register(`${baseUrl}/sw.js`, { scope: `${baseUrl}/` })
    .then((registration) => {
      // An update finished downloading during an earlier visit.
      if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);

      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          // With no controller this is the first install, not an update.
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
        });
      });

      // Long-lived tabs and installed apps: check for a new deploy when refocused.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      });
    })
    .catch((error: unknown) => console.warn('[pwa] service worker registration failed', error));
}

/**
 * Asks the browser not to evict our IndexedDB data under storage pressure.
 * Chrome decides silently; Firefox shows a prompt, so wait for a user gesture.
 */
export function requestPersistentStorage(): void {
  if (!isBrowser() || typeof navigator.storage?.persist !== 'function') return;

  const request = async () => {
    try {
      if (!(await navigator.storage.persisted())) await navigator.storage.persist();
    } catch {
      // Not fatal: data still persists, it just may be evicted under pressure.
    }
  };
  window.addEventListener('pointerdown', () => void request(), { once: true });
}
