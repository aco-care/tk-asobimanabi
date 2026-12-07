import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingle = process.env.SINGLE_FILE === 'true';

export default defineConfig({
  base: './',
  plugins: isSingle ? [react(), viteSingleFile()] : [react()],
  build: {
    outDir: isSingle ? 'dist-single' : 'dist',
    assetsInlineLimit: isSingle ? 100000000 : 4096,
  },
  server: {
    port: 5174,
    host: true,
  },
});
