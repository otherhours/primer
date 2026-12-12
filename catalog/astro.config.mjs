import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';
export default defineConfig({
  site: process.env.PRIMER_SITE_URL || 'https://otherhours.gitlab.io',
  base, outDir: '../site',
  vite: {server: {watch: {usePolling:true, interval:500}}},
  integrations: [starlight({title: 'Primer', description: 'One visual vocabulary for web and terminal.',
    logo: {src: '../assets/brand/mark.svg', alt: 'Primer printing plate'},
    customCss: ['./src/styles/custom.css', './src/styles/docs.css'],
    components: {PageFrame: './src/components/WorkspaceFrame.astro', Sidebar: './src/components/WorkspaceSidebar.astro', ThemeSelect: './src/components/PrimerThemeSelect.astro', PageTitle: './src/components/DocsTitle.astro'},
    sidebar: [
      {label: 'Start here', items: [{label:'Overview', slug:''}, {label:'Task Manifesto ↗', link:'https://hyugin.com/manifestos/tasks/'}, {label:'Notes Manifesto ↗', link:'https://hyugin.com/manifestos/notes/'}, 'guides/agent-kit', 'guides/design-standard', 'guides/design-principles', 'guides/fable-foundations']},
      {label: 'Components', items: ['components/button', 'components/input', 'components/select',
        'components/dialog', 'components/popover', 'components/dropdown-menu', 'components/command-palette',
        'components/data-table', 'components/workspace', 'components/badge', 'specs']},
      {label: 'Foundations', items: ['foundations/color','foundations/type','foundations/space','foundations/icon-motion','foundations/terminal','tokens/explorer']},
      {label: 'Use Primer', items: ['guides/react', 'guides/web-components', 'guides/adoption', 'guides/web','guides/desktop','guides/elements','guides/terminal','guides/tokens','guides/token-procedures','guides/migrating-to-1-0','guides/accessibility','guides/design-review','guides/design-skills']},
      {label: 'Patterns', items: ['patterns/interactions', 'guides/component-guidance', 'guides/desktop-patterns', 'dashboards', 'specs']},
      {label: 'Project', items: ['guides/platform', 'guides/repository','brand/assets','guides/contributing','guides/deployment','guides/design-history','project/inspiration']}
    ],
  })],
});
