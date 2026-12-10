// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import agentation from 'astro-agentation';

// https://astro.build/config
export default defineConfig({
  site: 'https://mistico.dev',
  trailingSlash: 'always',
  // Keep whitespace-safe minification (Astro 7 defaults to 'jsx').
  compressHTML: true,
  integrations: [sitemap(), agentation()],
  vite: {
    build: {
      // Emit every script as a file in /_astro/ instead of inlining it, so the CSP can be script-src 'self'.
      assetsInlineLimit: 0,
    },
  },
});
