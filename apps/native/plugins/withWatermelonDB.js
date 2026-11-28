// @ts-check
/**
 * Expo config plugin for WatermelonDB native setup.
 *
 * iOS:     adds the npm-vendored `simdjson` pod WatermelonDB depends on.
 *          JSI works out of the box after that.
 * Android: the bridge module is autolinked. With `{ android: { jsi: true } }` it
 *          also links the optional `android-jsi` module for synchronous JSI access.
 *          If JSI can't be installed at runtime, WatermelonDB falls back to the
 *          asynchronous bridge automatically.
 */
const {
  withDangerousMod,
  withSettingsGradle,
  withAppBuildGradle,
  withMainApplication,
  withProjectBuildGradle,
  createRunOncePlugin,
} = require('expo/config-plugins');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');
const fs = require('node:fs');
const path = require('node:path');

const TAG = 'watermelondb';

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withSimdjsonPod = (config) =>
  withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const podfile = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      const contents = fs.readFileSync(podfile, 'utf8');
      const result = mergeContents({
        tag: `${TAG}-simdjson`,
        src: contents,
        newSrc: `  pod 'simdjson', path: File.dirname(\`node --print "require.resolve('@nozbe/simdjson/package.json')"\`), modular_headers: true`,
        anchor: /use_expo_modules!/,
        offset: 1,
        comment: '#',
      });
      fs.writeFileSync(podfile, result.contents);
      return cfg;
    },
  ]);

/**
 * AGP 8+ no longer generates BuildConfig for library modules, but
 * WatermelonDB's Android sources reference `BuildConfig.DEBUG`.
 * Re-enable it for the WatermelonDB modules only.
 * @type {import('expo/config-plugins').ConfigPlugin}
 */
const withBuildConfigForWatermelon = (config) =>
  withProjectBuildGradle(config, (cfg) => {
    cfg.modResults.contents = mergeContents({
      tag: `${TAG}-buildconfig`,
      src: cfg.modResults.contents,
      newSrc: `subprojects { p ->
  if (p.name.contains('watermelondb')) {
    p.plugins.withId('com.android.library') {
      p.android.buildFeatures.buildConfig = true
    }
  }
}`,
      anchor: /apply plugin: "com\.facebook\.react\.rootproject"/,
      offset: 1,
      comment: '//',
    }).contents;
    return cfg;
  });

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withAndroidJsi = (config) => {
  config = withSettingsGradle(config, (cfg) => {
    cfg.modResults.contents = mergeContents({
      tag: `${TAG}-jsi-settings`,
      src: cfg.modResults.contents,
      newSrc: `include ':watermelondb-jsi'
def watermelonDir = new File(["node", "--print", "require.resolve('@nozbe/watermelondb/package.json')"].execute(null, rootDir).text.trim()).getParentFile()
project(':watermelondb-jsi').projectDir = new File(watermelonDir, 'native/android-jsi')`,
      anchor: /include ':app'/,
      offset: 1,
      comment: '//',
    }).contents;
    return cfg;
  });

  config = withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = mergeContents({
      tag: `${TAG}-jsi-dependency`,
      src: cfg.modResults.contents,
      newSrc: "    implementation project(':watermelondb-jsi')",
      anchor: /dependencies\s*\{/,
      offset: 1,
      comment: '//',
    }).contents;
    return cfg;
  });

  config = withMainApplication(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (!src.includes('WatermelonDBJSIPackage')) {
      src = src.replace(
        /^(package .+\n)/m,
        '$1\nimport com.nozbe.watermelondb.jsi.WatermelonDBJSIPackage\n',
      );
      // Kotlin template: PackageList(this).packages.apply { ... }
      src = src.replace(
        /PackageList\(this\)\.packages\.apply \{/,
        'PackageList(this).packages.apply {\n              add(WatermelonDBJSIPackage())',
      );
    }
    cfg.modResults.contents = src;
    return cfg;
  });

  return config;
};

/** @type {import('expo/config-plugins').ConfigPlugin<{ android?: { jsi?: boolean } } | void>} */
const withWatermelonDB = (config, options) => {
  config = withSimdjsonPod(config);
  config = withBuildConfigForWatermelon(config);
  if (options?.android?.jsi) config = withAndroidJsi(config);
  return config;
};

module.exports = createRunOncePlugin(withWatermelonDB, 'with-watermelondb', '1.0.0');
