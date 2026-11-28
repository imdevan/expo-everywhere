module.exports = (api) => {
  api.cache(true);
  return {
    // babel-preset-expo (SDK 55+) applies legacy decorators — which WatermelonDB
    // models use — automatically, in the right order relative to TypeScript.
    presets: ['babel-preset-expo'],
  };
};
