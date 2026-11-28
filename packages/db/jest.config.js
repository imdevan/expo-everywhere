/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  // WatermelonDB ships modern JS that needs transpiling.
  transformIgnorePatterns: ['node_modules/(?!@nozbe/watermelondb)'],
};
