import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://github.io',
  base: '/encyklopedia-akwarystyczna',
  vite: {
    plugins: [tailwindcss()],
  },
});
