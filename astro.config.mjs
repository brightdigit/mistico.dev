// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://mistico.dev',
  // Keep whitespace-safe minification (Astro 7 defaults to 'jsx').
  compressHTML: true,
  integrations: [sitemap()],
});
