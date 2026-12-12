import { defineConfig } from 'vite';

const isSingleFile = process.env.SINGLE_FILE === '1';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    cssCodeSplit: false,
    chunkSizeWarningLimit: isSingleFile ? 4500 : 3200,
    rollupOptions: isSingleFile
      ? undefined
      : {
          output: {
            manualChunks(id) {
              if (id.includes('/src/data/famousCatalog2500')) {
                return 'canon-2500';
              }
              if (
                id.includes('/src/data/famousCatalogMega') ||
                id.includes('/src/data/famousPapersExpanded') ||
                id.includes('/src/data/famousPapers')
              ) {
                return 'canon-core';
              }
              if (
                id.includes('/src/data/disciplines') ||
                id.includes('/src/data/proceduralEraLexicon')
              ) {
                return 'field-lexicons';
              }
              return undefined;
            },
          },
        },
  },
});
