import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
const base = (process.env.PRIMER_SITE_BASE || '/').replace(/\/$/, '') + '/';
export default defineConfig({
  site: process.env.PRIMER_SITE_URL || 'https://otherhours.github.io',
  base, outDir: '../site',
  vite: {server: {watch: {usePolling:true, interval:500}}},
  integrations: [starlight({title: 'Primer', description: 'Build with Primer’s design tokens, React controls and Web Components.',
    logo: {src: '../assets/brand/mark.svg', alt: 'Primer printing plate'},
    customCss: ['./src/styles/custom.css', './src/styles/docs.css', './src/styles/navigation.css'],
    expressiveCode: { defaultProps: { wrap: true, preserveIndent: false } },
    routeMiddleware: './src/lib/docs-pagination.ts',
    components: {PageFrame: './src/components/WorkspaceFrame.astro', Sidebar: './src/components/WorkspaceSidebar.astro', ThemeSelect: './src/components/PrimerThemeSelect.astro', PageTitle: './src/components/DocsTitle.astro'},
    // The first item in each group is its header and breadcrumb destination.
    sidebar: [
      {label: 'Overview', items: [
        {label: 'Overview', slug: ''},
        {label: 'Get started', slug: 'guides/getting-started'},
      ]},
      {label: 'Components', items: [
        {label: 'All components', slug: 'components'},
        'components/button', 'components/input', 'components/select',
        'components/dialog', 'components/popover', 'components/dropdown-menu', 'components/command-palette',
        'components/data-table', 'components/badge', 'components/workspace', 'guides/component-guidance', 'specs',
      ]},
      {label: 'Patterns', items: [
        {label: 'All patterns', slug: 'patterns'},
        'patterns/interactions', 'guides/workspace-recipe', 'guides/inbox-recipe', 'guides/reading-recipe',
        'dashboards', 'guides/desktop-patterns',
        {label: 'Workspace hierarchy', slug: 'guides/desktop-workspace-rhythm'},
        {label: 'Page surfaces', slug: 'guides/desktop-page-surfaces'},
        {label: 'Desktop artwork and icons', slug: 'guides/desktop-artwork-icons'},
      ]},
      {label: 'Registry', items: [
        'registry',
        {label: 'React and Vite', slug: 'guides/react'},
        'guides/web-components',
        {label: 'Portable design kit', slug: 'guides/agent-kit'},
        {label: 'Vanilla CSS', slug: 'guides/web'},
        {label: 'Build your own registry', slug: 'guides/registry'},
      ]},
      {label: 'Foundations', items: [
        'guides/design-standard', 'guides/design-principles', 'foundations/color', 'foundations/type',
        {label: 'Using Geist in CSS', slug: 'guides/type'},
        'foundations/space', 'foundations/icon-motion',
        {label: 'Icon motion recipes', slug: 'guides/icon-motion'},
        'foundations/terminal', 'tokens/explorer',
        'guides/tokens', 'guides/token-procedures', 'guides/fable-foundations',
      ]},
      {label: 'Guides', items: [
        {label: 'All guides', slug: 'guides'},
        {label: 'Enterprise applications', slug: 'guides/enterprise'},
        {label: 'Adoption plan', slug: 'guides/adoption'},
        'guides/web-component-tradeoffs', 'guides/accessibility', 'guides/elements', 'guides/desktop',
        'guides/terminal', 'guides/migrating-to-1-0', 'guides/design-review', 'guides/design-skills',
      ]},
      {label: 'Project', items: [
        'guides/platform',
        {label: 'Web Component pilot roadmap', slug: 'guides/web-component-plan'},
        'guides/repository', 'brand/assets', 'guides/contributing', 'guides/site-verification', 'guides/deployment',
        'guides/design-history',
        {label: 'Tally integration study', slug: 'guides/tally'},
        {label: 'Fable design study', slug: 'guides/fable'},
        {label: 'Notami theme study', slug: 'guides/notami'},
        'guides/desktop-reference-audit', 'project/inspiration',
        {label: 'Task Manifesto ↗', link: 'https://hyugin.com/manifestos/tasks/'},
        {label: 'Notes Manifesto ↗', link: 'https://hyugin.com/manifestos/notes/'},
      ]},
    ],
  })],
});
