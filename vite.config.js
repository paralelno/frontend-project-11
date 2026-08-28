import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Относительные пути: сборка работает и под корнем (hexlet-check),
// и в подпапке (GitHub Pages /frontend-project-11/).
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
});
