import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const indexEntry = resolve(__dirname, 'src/index.js');

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    minify: 'esbuild',
    lib: {
      entry: resolve(__dirname, 'src/react.js'),
      formats: ['es'],
      fileName: () => 'react.js',
    },
    rollupOptions: {
      external: (id) =>
        id === 'react' ||
        id === 'react/jsx-runtime' ||
        id === './index.js' ||
        id === indexEntry,
      output: {
        paths: (id) => (id === indexEntry || id === './index.js' ? './litha-coffee-loader.js' : id),
      },
    },
  },
});
