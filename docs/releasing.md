# Releasing

## Versioning

The root `package.json` `version` is the single source of truth:

- `apps/native/app.config.ts` reads it for `version`, and derives `ios.buildNumber` / `android.versionCode` (`major*10000 + minor*100 + patch`).
- `apps/desktop/src-tauri/tauri.conf.json` points `version` at it.

```sh
bun run version:set 1.2.0       # also syncs workspace package.json files + Cargo.toml
git commit -am "v1.2.0"
git tag v1.2.0 && git push --follow-tags
```

**Tag convention:** a single `v*` tag releases everything. It triggers both `release-mobile.yml` and `release-desktop.yml`. Both workflows also run manually from the Actions tab.

If you need to ship a second build of the same version (e.g. a store rejection), bump the patch version. The build number is derived from the version.

## Mobile (EAS)

One-time setup:

```sh
cd apps/native
bunx eas-cli login
bunx eas-cli init            # creates the EAS project; set EAS_PROJECT_ID or paste the id into app.config.ts
```

- Add an `EXPO_TOKEN` repository secret (expo.dev → Access tokens).
- iOS submit: set `ascAppId` in `eas.json`; credentials are managed by EAS.
- Android submit: create a Google Play service account key. Either commit it as `google-play-service-account.json` (it is gitignored by default; better: upload it with `eas credentials`), and create the app in Play Console with one manual upload first.

Profiles (`apps/native/eas.json`):

| Profile | What |
| --- | --- |
| `development` | Dev client (simulator build on iOS, APK on Android) |
| `preview` | Internal distribution build for testers |
| `production` | Store build; the workflow auto-submits to TestFlight and the Play **internal** track. Android release builds have no INTERNET permission. |

Local builds: `bunx eas-cli build --local -p android --profile preview`.

### OTA updates

Not included. The app is offline-first and has no network access in production. If you want EAS Update, run `bunx expo install expo-updates && bunx eas-cli update:configure`, remove the INTERNET block in `app.config.ts`, and add a `runtimeVersion` policy.

## Desktop (Tauri)

`release-desktop.yml` builds a matrix on tag: macOS (Apple Silicon + Intel `.dmg`/`.app`), Windows (`.msi` + NSIS `.exe`), Linux (`.AppImage`, `.deb`, `.rpm`). Everything goes to a **draft** GitHub release for you to review and publish.

Local: `bun run build:desktop` (exports the web bundle first via Turbo, then `tauri build`). Output: `apps/desktop/src-tauri/target/release/bundle/`.

### Code signing

Unsigned builds work but trigger Gatekeeper / SmartScreen warnings.

- **macOS:** add secrets `APPLE_CERTIFICATE` (base64 .p12), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, and for notarization `APPLE_ID`, `APPLE_PASSWORD` (app-specific password), `APPLE_TEAM_ID`. The workflow already passes them through. See <https://v2.tauri.app/distribute/sign/macos/>.
- **Windows:** set `bundle.windows.certificateThumbprint` (+ `timestampUrl`) in `tauri.conf.json` and import the certificate in the workflow, or use Azure Trusted Signing. See <https://v2.tauri.app/distribute/sign/windows/>.

### Auto-updates

Not included, for the same offline reason. To add: `tauri-plugin-updater`, a signing key pair (`bunx tauri signer generate`), `createUpdaterArtifacts: true` in `bundle`, and an endpoint. See <https://v2.tauri.app/plugin/updater/>.

## Turbo remote cache (optional)

Set a `TURBO_TOKEN` secret and `TURBO_TEAM` variable in the repo; CI picks them up automatically.
