import { defineConfig } from 'vite';

// base './' lets the built site work from any folder, including GitHub Pages project sites.
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
});
