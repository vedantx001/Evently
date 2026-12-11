export default {
  testEnvironment: 'node',
  // Disable transforms so Jest runs files directly with Node's native ES Module loader.
  transform: {},
  testMatch: ['**/tests/**/*.test.js'],
  // Run suites sequentially so integration tests do not interfere on the shared test database.
  maxWorkers: 1,
  testTimeout: 15000,
  collectCoverageFrom: [
    'app.js',
    'config/**/*.js',
    'models/**/*.js',
    'controllers/**/*.js',
    'middleware/**/*.js',
    'routes/**/*.js',
    'utils/**/*.js',
  ],
};
