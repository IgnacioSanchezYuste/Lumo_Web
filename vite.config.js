import { defineConfig } from 'vite';
// base './' para que funcione igual en GitHub Pages (subruta) y en el VPS (raíz)
export default defineConfig({ base: './', build: { target: 'es2020', chunkSizeWarningLimit: 900 } });
