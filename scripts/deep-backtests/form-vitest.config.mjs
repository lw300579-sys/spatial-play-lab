const config = {
  root: process.env.FORM_APP_ROOT ?? process.cwd(),
  cacheDir: '/private/tmp/form-ar-audit-vite-cache',
  test: {
    environment: 'node',
    include: ['src/utils/ball/replayFootage.test.ts'],
    testTimeout: 600_000,
  },
};

export default config;
