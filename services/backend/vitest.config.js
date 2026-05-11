// Vitest configuration for the backend service.
// Uses Node environment and loads env vars via the setup file before tests run.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
  },
});
