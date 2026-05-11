// Vitest configuration for the React frontend test suite.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  esbuild: {
    // Ensure the automatic JSX runtime is used so source files don't need React imports.
    jsx: 'automatic',
  },
  test: {
    // Use jsdom to simulate a browser environment for React component tests.
    environment: 'jsdom',
    // Enable global test functions (describe, it, expect) without imports.
    globals: true,
    // Run the setup file before each test suite for shared matchers and mocks.
    setupFiles: ['./src/tests/setup.js'],
  },
});
