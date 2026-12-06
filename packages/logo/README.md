# @repo/logo

The app logo, and the generator that turns it into every icon, splash image, and favicon.

```sh
bun generate:logo-assets   # from the repo root
```

The output is committed, so builds and CI never run this. Run it again after you change the logo or `logo.config.js`, check the images, and commit them.

## Changing the logo

1. Replace `logo.svg` with your mark. Use a transparent background and crop it tight; the generator handles padding. PNG or JPG work too (1024px or larger), but SVG stays sharp at every size.
2. Replace `background.svg`, or set `background` to a hex color in `logo.config.js`.
3. Run `bun generate:logo-assets`.

## `logo.config.js`

| Option         | Default              | What it writes                                                                                                   |
| -------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `logo`         | `'./logo.svg'`       | The mark. `.svg`, `.png`, or `.jpg`.                                                                             |
| `background`   | `'./background.svg'` | Icon background: an image (cropped to a square) or a hex color.                                                  |
| `ios`          | `true`               | `apps/native/assets/images/icon.png`: 1024px, opaque. Expo also uses it as the default icon.                     |
| `android`      | `true`               | `android-icon-{foreground,background,monochrome}.png` for the adaptive icon; the mark sits inside the safe zone. |
| `splashScreen` | `true`               | `splash-icon.png`: the icon as a rounded tile. Splash background colors stay in `apps/native/app.config.ts`.     |
| `favicon`      | `true`               | `favicon.png` plus the PWA icons in `apps/web/public/icons` (192, 512, apple-touch-icon).                        |
| `desktop`      | `true`               | The Tauri icon set in `apps/desktop/src-tauri/icons`, via `tauri icon`.                                          |

Set a target to `false` to keep its current files, for example if you maintain the Android icon by hand. Unknown options, wrong types, and missing files fail with a list of what's wrong.

Sizes and padding (`LOGO_SCALE`, `TILE_RADIUS`, `SPLASH_TILE`) are constants at the top of `scripts/generate.ts`.

## Requirements

Nothing beyond `bun install`: rendering uses `sharp`, which ships its own libvips and SVG renderer. The `desktop` target runs the Tauri CLI from `apps/desktop`, which is also installed by `bun install`.
