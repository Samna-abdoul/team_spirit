import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'esbuild',
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'LithaCoffeeLoader',
      formats: ['es', 'umd'],
      fileName: (format) =>
        format === 'umd' ? 'litha-coffee-loader.umd.cjs' : 'litha-coffee-loader.js',
    },
    rollupOptions: {
      output: {
        exports: 'named',
      },
    },
  },
});
