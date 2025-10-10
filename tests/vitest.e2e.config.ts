import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['e2e/**/*.test.ts'],
    environment: 'node',
    globals: true,
    testTimeout: 60000, // 60 segundos para tests E2E
    hookTimeout: 30000, // 30 segundos para hooks
    setupFiles: ['e2e/setup-e2e.ts']
  },
  resolve: {
    alias: {
      '@': '/home/raflvz/Documentos/GitHub/chess-app'
    }
  }
});

