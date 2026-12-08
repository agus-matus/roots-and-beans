module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/test/setup.cjs'],
  testMatch: ['<rootDir>/test/**/*.spec.jsx'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx']
};
