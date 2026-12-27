import { defineConfig } from 'vite-plus';

/** Ganze Durchgänge durch Level 1. Eigenes Projekt, weil sie für Mutationstests zu lange dauern. */
export default defineConfig({
  test: {
    name: 'durchlauf',
    environment: 'node',
    include: ['tests/durchlauf/**/*.test.ts'],
    // Schützt nur vor Hängern; langsame Prüfrechner brauchen doppelt so lang wie schnelle
    testTimeout: 90_000,
  },
});
