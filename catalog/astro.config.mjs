import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';
export default defineConfig({
  site: process.env.PRIMER_SITE_URL || 'https://otherhours.gitlab.io',
  base, outDir: '../site',
  vite: {server: {watch: {usePolling:true, interval:500}}},
  integrations: [starlight({title: 'Primer', description: 'Build with Primer’s design tokens, React controls and Web Components.',
    logo: {src: '../assets/brand/mark.svg', alt: 'Primer printing plate'},
    customCss: ['./src/styles/custom.css', './src/styles/docs.css'],
    components: {PageFrame: './src/components/WorkspaceFrame.astro', Sidebar: './src/components/WorkspaceSidebar.astro', ThemeSelect: './src/components/PrimerThemeSelect.astro', PageTitle: './src/components/DocsTitle.astro'},
    sidebar: [
      {label: 'Start here', items: [
        {label: 'Overview', slug: ''},
        {label: 'Get started', slug: 'guides/getting-started'},
        'guides/design-principles',
      ]},
      {label: 'Registry', items: [
        'registry',
        {label: 'Build your own registry', slug: 'guides/registry'},
        {label: 'Enterprise applications', slug: 'guides/enterprise'},
        {label: 'Adoption plan', slug: 'guides/adoption'},
      ]},
      {label: 'Installation', items: [
        {label: 'React and Vite', slug: 'guides/react'},
        'guides/web-components',
        'guides/web-component-tradeoffs',
        {label: 'Portable design kit', slug: 'guides/agent-kit'},
        {label: 'Vanilla CSS', slug: 'guides/web'},
      ]},
      {label: 'Components', items: [
        'components/workspace', 'components/button', 'components/input', 'components/select',
        'components/dialog', 'components/popover', 'components/dropdown-menu', 'components/command-palette',
        'components/data-table', 'components/badge', 'guides/component-guidance', 'specs',
      ]},
      {label: 'Foundations', items: [
        'guides/design-standard', 'foundations/color', 'foundations/type', 'foundations/space',
        'foundations/icon-motion', 'foundations/terminal', 'tokens/explorer', 'guides/accessibility',
        'guides/fable-foundations',
      ]},
      {label: 'Patterns', items: [
        'patterns/interactions', 'guides/workspace-recipe', 'guides/inbox-recipe', 'guides/reading-recipe',
        'dashboards', 'guides/desktop-patterns',
      ]},
      {label: 'Integration', items: [
        'guides/elements', 'guides/desktop', 'guides/terminal', 'guides/tokens',
        'guides/token-procedures', 'guides/migrating-to-1-0', 'guides/design-review', 'guides/design-skills',
      ]},
      {label: 'Project', items: [
        'guides/platform', 'guides/repository', 'brand/assets', 'guides/contributing', 'guides/deployment',
        'guides/design-history', 'project/inspiration',
        {label: 'Task Manifesto ↗', link: 'https://hyugin.com/manifestos/tasks/'},
        {label: 'Notes Manifesto ↗', link: 'https://hyugin.com/manifestos/notes/'},
      ]},
    ],
  })],
});
