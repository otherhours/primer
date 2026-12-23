# Install Primer for React

Choose a starting point for React 19. Each install copies editable TypeScript into your app. Primer tests these commands with shadcn 4.21.1.

- **One dialog.** [Start with a rename form](getting-started.md#new-react-project) in a minimal Vite project.
- **A complete workspace.** [Run a sample records app](#start-a-vite-app) with filters, sorting and editing.
- **An existing app.** [Configure the registry](#add-to-an-existing-application) and choose the controls you want.

For plain HTML or Astro, see [Web Components](web-components.md) and the [design kit](agent-kit.md).

## Start a Vite app

The [GitHub Pages registry](https://otherhours.github.io/primer/r/registry.json) and the starter share the same namespace. If your app previously used the GitLab Pages or Cloudflare URL, change only the `@primer` entry below. Keep your existing copied source and review updates separately.

1. Download the [workspace starter](/examples/primer-react-vite.zip), extract it and open the directory containing `package.json`.
2. Run the following commands with Node 24. The example uses local, fictional records. Reloading resets edits.

```sh
npm install
npx shadcn@4.21.1 add @primer/workspace
npm run build
npm run dev
```

The starter has a minimal `components.json` and a TypeScript path mapping for `@/*` to `./src/*`. It leaves `tailwind.baseColor` empty because Primer supplies its own palette. Components use sibling imports internally. You can use a custom UI alias. In Vite, resolve any application aliases in the bundler as well, as the starter does via `resolve.tsconfigPaths`.

## Add to an existing application

Keep the host's aliases and styles. Merge this entry into its [components.json](https://ui.shadcn.com/docs/components-json) registries. If the project has none, adapt the starter's file. Use TypeScript output, set `rsc` to match the host and set `tailwind.config` to an empty string for v4. A plain CSS app can point `tailwind.css` at its existing entry stylesheet.

```json
{
  "registries": {
    "@primer": "https://otherhours.github.io/primer/r/{name}.json"
  }
}
```

```sh
npx shadcn@4.21.1 list @primer
npx shadcn@4.21.1 add @primer/button
```

The example above installs a single button. For the rename form, use the [full dialog example command](/components/dialog/?implementation=react#example) instead. [Browse other components](/components/?implementation=react) to see exactly what each example needs. The first item brings `@primer/foundation`, including Geist and both license notices. Import the CSS once from the application entry point. Use the configured UI path in place of the example path.

```tsx
import './components/ui/primer/foundation.css'
import { Button } from './components/ui/primer/button'

export function SaveView() {
  return <Button type="submit">Save view</Button>
}
```

Use `<html data-primer-theme="system">` and `<body class="primer">` for a dedicated shell. Change the theme attribute to `light`, `dark` or `system` at runtime. Orange is the default. For a different approved accent, set `data-primer-accent` on the same element. The body scope includes portals so floating surfaces share type, focus and reduced-motion rules. In a mixed app, use a themed `.primer` wrapper for inline controls. Pass a descendant element as the `container` prop of DialogContent, PopoverContent, DropdownMenuContent and CommandPalette. Keep it outside clipping or transformed ancestors. The workspace block assumes a dedicated shell. Keep the original kit CSS and the React bundle on separate routes or choose one shared foundation per document. Do not load the vanilla drawer script for React-owned navigation.

**Astro.** Keep content routes static. When React is already enabled, render a component with `client:load` for immediately interactive controls or `client:visible` for a lower section. Load the CSS in the layout. The Primer catalog embeds a separate Vite preview to give components their own viewport and theme.

**Server-rendered React.** Use the host's client boundary for interactive components. Keep data loading and authorization in the application. Pass serializable data into the boundary and define action callbacks there. Retain framework-specific navigation links and handlers.

## Optional Tailwind v4

For a project already compiling Tailwind v4, run `npx shadcn@4.21.1 add @primer/tailwind`. Load the adapter once. For a fresh Vite integration, install `tailwindcss@4` and `@tailwindcss/vite@4`, register the Tailwind Vite plugin and use these imports in the entry stylesheet. Avoid duplicate imports in an existing pipeline.

```css
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "./components/ui/primer/foundation.css" layer(components);
@import "./components/ui/primer/tailwind.css";
@import "tailwindcss/utilities.css" layer(utilities);
```

Use `bg-primer-background`, `text-primer-foreground`, `gap-primer-control-gap` and `rounded-primer-control-radius`. The adapter skips Preflight. Utilities refer to the original CSS variables, so changing the theme never requires a rebuild. For existing shadcn controls, put `class="primer-shadcn"` on the themed container to expose conventional variables such as `--primary`, `--ring` and `--radius`. Use full color values such as `var(--primary)`. Legacy HSL channel wrappers are incompatible. Scope aliases to avoid colliding with local variables. When nesting themes, reapply the class at the inner boundary. Vivid orange remains decorative.

## Discovery and updates

Read [registry metadata](/r/registry.json) for item names, dependencies, guidance, variants, states and keyboard behavior. Find the same spec in [the contract](/dist/contract.json) to map parts to roles. Review the component's example, check a populated screen and keep changes to application data in the host.

The standard [shadcn MCP server](https://ui.shadcn.com/docs/mcp) is useful for agents that search and install from multiple configured registries. It is optional. The CLI and JSON are enough in CI. Use the consumer's own working directory and configuration, restrict sources to reviewed registries and inspect dependency and file changes. No custom MCP service or shared API key is required.

```toml
[mcp_servers.shadcn]
command = "npx"
args = ["-y", "shadcn@4.21.1", "mcp"]
```

1. Read [the manifest](/r/manifest.json). For a release, pin the namespace to `https://otherhours.github.io/primer/r/<revision>/{name}.json` using the full frozen revision. Keep the CLI version, copied files, both notices, config and npm lockfile in version control. Development snapshots last only for their build unless frozen.
2. Compare the old and new manifests with `node scripts/registry/diff.mjs old.json new.json` in Primer or download [the standalone comparison tool](/r/diff.mjs). Review the changelog and use `npx shadcn@4.21.1 add @primer/workspace --dry-run` after updating the pin on a branch. Review file diffs before applying. Reconcile local changes without a blanket overwrite.
3. For token changes, use the [token procedures](token-procedures.md) and `npm run tokens:diff` in Primer. Use `tokens:migrate` on a clean branch and inspect the proposed replacements. Rebuild and test both appearances, focus return and narrow layouts. Roll back the source, configuration and lockfile together.
