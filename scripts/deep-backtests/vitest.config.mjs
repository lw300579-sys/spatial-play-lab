const config = {
  test: {
    environment: 'node',
    globals: true,
    include: ['scripts/deep-backtests/**/*.test.ts'],
    setupFiles: ['scripts/deep-backtests/setup.ts'],
    testTimeout: 120_000,
  },
};

export default config;
