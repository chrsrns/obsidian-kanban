import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'preact',
  },
  resolve: {
    alias: [
      {
        find: /^obsidian-daily-notes-interface$/,
        replacement: path.resolve(dirname, 'tests/mocks/dailyNotes.ts'),
      },
      { find: /^obsidian-dataview$/, replacement: path.resolve(dirname, 'tests/mocks/dataview.ts') },
      { find: /^obsidian$/, replacement: path.resolve(dirname, 'tests/mocks/obsidian.ts') },
      { find: /^src\//, replacement: path.resolve(dirname, 'src') + '/' },
    ],
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
