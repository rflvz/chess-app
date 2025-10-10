import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'integration',
    include: ['integration/**/*.test.ts'],
    globals: true,
    environment: 'node',
    setupFiles: ['./setup/integration-setup.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage/integration',
      exclude: [
        'node_modules/**',
        'e2e/**',
        'performance/**',
        '**/*.config.ts',
        '**/setup/**'
      ]
    }
  }
});

