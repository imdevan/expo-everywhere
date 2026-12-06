/**
 * Options for `bun generate:logo-assets`. Paths are relative to this file.
 *
 * @type {import('./scripts/config').LogoConfig}
 */
export default {
  /** The mark: SVG (preferred), PNG, or JPG. Transparent background, trimmed tight. */
  logo: './logo.svg',
  /** Icon background: an image (SVG/PNG/JPG, cropped to a square) or a hex color. */
  background: './background.svg',

  /** Splash screen image (`splash-icon.png`): the icon as a rounded tile. */
  splashScreen: true,
  /** Web favicon plus the PWA icons (192, 512, apple-touch-icon). */
  favicon: true,
  /** Android adaptive icon: foreground, background, and monochrome layers. */
  android: true,
  /** iOS app icon (`icon.png`, 1024px, opaque). Expo also uses it as the default icon. */
  ios: true,
  /** Tauri desktop icons (`.icns`, `.ico`, PNGs), via `tauri icon`. */
  desktop: true,
};
