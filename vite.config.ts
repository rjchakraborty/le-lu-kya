import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: process.env.SINGLE_FILE === 'true' ? [react(), viteSingleFile()] : [react()],
});
