import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins:[react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
    // Festive effects off in tests, so results don't depend on the date CI runs
    // (src/seasonal turns them back on in its own tests).
    env: { VITE_SEASONAL: 'off' },
  },
});