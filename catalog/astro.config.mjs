import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';

export default defineConfig({
  site: process.env.PRIMER_SITE_URL || 'https://otherhours.github.io',
  base,
  outDir: '../site',
  integrations: [react(), mdx()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: true,
    },
  },
  vite: {
    server: {
      watch: { usePolling: true, interval: 500 },
    },
  },
});
