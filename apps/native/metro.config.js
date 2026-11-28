// Expo's default Metro config auto-detects Bun/npm workspaces (SDK 52+):
// it watches the monorepo root and resolves hoisted node_modules, so
// `@repo/*` packages work without manual watchFolders.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// WatermelonDB's LokiJS adapter is required lazily on web only.
config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs', 'mjs'];

module.exports = config;
