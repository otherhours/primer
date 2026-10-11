import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
export default defineConfig({
  site: process.env.PRIMER_SITE_URL || 'https://hyugin.gitlab.io', base: process.env.PRIMER_SITE_BASE || '/', outDir: '../site',
  vite: {server: {watch: {usePolling:true, interval:500}}},
  integrations: [starlight({title: 'Primer', description: 'One visual vocabulary for web and terminal.',
    logo: {light: './src/assets/primer-mark-light.svg', dark: './src/assets/primer-mark-dark.svg', alt: 'Primer printing block'},
    customCss: ['./src/styles/custom.css'],
    components: {Head: './src/components/PaletteHead.astro', ThemeSelect: './src/components/PaletteSelect.astro'},
    sidebar: [
      {label: 'Start here', items: [{label:'Overview', slug:''}, 'guides/design-principles']},
      {label: 'Foundations', items: ['foundations/color','foundations/type','foundations/space','foundations/terminal','tokens/explorer']},
      {label: 'Use Primer', items: ['guides/web','guides/terminal','guides/tokens','guides/accessibility','guides/design-review','guides/design-skills','dashboards']},
      {label: 'Project', items: ['brand/assets','guides/contributing','guides/deployment','guides/supernova','project/inspiration']}
    ],
  })],
});
