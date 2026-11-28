import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import {readFileSync} from 'node:fs';
const {redirects} = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';
export default defineConfig({
  site: process.env.PRIMER_SITE_URL || (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://primer-opal.vercel.app'),
  base, outDir: '../site',
  redirects: Object.fromEntries(redirects.map(({source, destination, statusCode}) => [source, {destination, status: statusCode}])),
  vite: {server: {watch: {usePolling:true, interval:500}}},
  integrations: [starlight({title: 'Primer', description: 'One visual vocabulary for web and terminal.',
    logo: {light: './src/assets/primer-mark-light.svg', dark: './src/assets/primer-mark-dark.svg', alt: 'Primer printing plate'},
    customCss: ['./src/styles/custom.css', './src/styles/docs.css'],
    components: {PageFrame: './src/components/WorkspaceFrame.astro', Sidebar: './src/components/WorkspaceSidebar.astro', ThemeSelect: './src/components/PrimerThemeSelect.astro', PageTitle: './src/components/DocsTitle.astro'},
    sidebar: [
      {label: 'Start here', items: [{label:'Overview', slug:''}, {label:'Task Manifesto ↗', link:'https://hyugin.com/manifestos/tasks/'}, {label:'Notes Manifesto ↗', link:'https://hyugin.com/manifestos/notes/'}, 'guides/agent-kit', 'guides/design-standard', 'guides/design-principles', 'guides/fable-foundations']},
      {label: 'Components', items: ['components/badge', 'specs']},
      {label: 'Foundations', items: ['foundations/color','foundations/type','foundations/space','foundations/icon-motion','foundations/terminal','tokens/explorer']},
      {label: 'Use Primer', items: ['guides/web','guides/desktop','guides/elements','guides/terminal','guides/tokens','guides/token-procedures','guides/migrating-to-1-0','guides/accessibility','guides/design-review','guides/design-skills']},
      {label: 'Patterns', items: ['patterns/interactions', 'guides/component-guidance', 'guides/desktop-patterns', 'guides/desktop-reference-audit', 'dashboards', 'specs']},
      {label: 'Apps', items: ['guides/tally', 'guides/fable', 'guides/notami']},
      {label: 'Project', items: ['guides/repository','brand/assets','guides/contributing','guides/deployment','project/inspiration']}
    ],
  })],
});
