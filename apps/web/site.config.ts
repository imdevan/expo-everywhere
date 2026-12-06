/**
 * Everything the GitHub Pages build needs to know about the site.
 *
 * Deploy-specific values come from env vars so forks and custom domains work
 * without code changes (see docs/web.md):
 *   WEB_BASE_URL  path the app is served under, e.g. `/expo-everywhere` (empty for a root/custom domain)
 *   WEB_SITE_URL  origin, e.g. `https://<user>.github.io` (enables canonical/OG URLs + sitemap)
 */
import app from '../native/app.identity.json';

/** `/expo-everywhere/` → `/expo-everywhere`, `/` or empty → `''`. Mirrors `apps/native/app.config.ts`. */
export function normalizeBaseUrl(value: string | undefined): string {
  const trimmed = value?.trim().replace(/\/+$/, '') ?? '';
  if (!trimmed) return '';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

const baseUrl = normalizeBaseUrl(process.env.WEB_BASE_URL);
const siteUrl = (process.env.WEB_SITE_URL ?? '').trim().replace(/\/+$/, '');

export const site = {
  name: app.name,
  shortName: app.name,
  description: app.description,
  slug: app.slug,
  lang: 'en',
  /** Path prefix, `''` or `/name` — never a trailing slash. */
  baseUrl,
  /** Origin without trailing slash, or `''` when unknown. */
  siteUrl,
  /** Absolute URL of the app root, when `WEB_SITE_URL` is set. */
  appUrl: siteUrl ? `${siteUrl}${baseUrl}/` : undefined,
  /**
   * Browser chrome colors. Keep in sync with `background` in
   * packages/ui/src/theme/tokens.ts (and the splash colors in app.config.ts,
   * and the boot styles in apps/native/public/index.html).
   */
  colors: {
    light: '#F7F7F5',
    dark: '#0C0D0F',
  },
  /**
   * Content Security Policy, delivered as a <meta> tag because Pages can't set
   * headers. Mirrors the desktop CSP in tauri.conf.json: nothing but this origin.
   * (`frame-ancestors` and `sandbox` are ignored in <meta>, so they're omitted.)
   */
  csp: [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; '),
} as const;
