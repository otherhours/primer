# Primer platform decisions

## Audit of the 0.4 development baseline

Reviewed Primer at `b1b67f58` and the [four consumer entry points](adoption.md). The design system already has a strong distribution boundary. Retain it while adding an optional way to copy working controls.

| Evidence | What works | What needs to change |
| --- | --- | --- |
| `tokens/primer.yaml`, `pipelines.yaml` and `scripts/tokens/` | The resolver checks aliases, types, theme parity, ordered scales and declared contrast pairs. The starting contract has 316 entries including compatibility aliases. CSS, JSON, DTCG, types and a machine-readable contract share the model. | A second Tailwind palette would drift. Generate references to existing public roles and reject missing or deprecated targets. |
| `tokens/type.yaml`, `space.yaml`, `layout.yaml`, `control.yaml` | Geist, a 15px interface scale, 17px reading text, 4px spacing steps and 44px targets preserve the Fable decisions. Dark is the token default. Explicit system appearance follows the device. | Keep compact web geometry separate from the desktop density profiles. Control typography can get smaller without shrinking the target. |
| `styles/type.css`, `controls.css`, `desktop.css` | Existing type, focus, reduced motion, shell, row, field and button styles already describe Primer. Six accent choices include orange. | The recipe resets the body margin. The default token sheet sets color-scheme on the root. Contain these when installing alongside an existing app. Never apply Tailwind Preflight for a pilot. |
| `specs/` and `skills/primer-design/` | Ten guidance specs and eight outlines. Button and Input show how to document actual behavior. The design skill asks for screen-level evidence. | Select lacked interaction guidance. Menu, Popover and Dialog needed precise focus rules. Table, palette and the complete workspace lacked specs. Expand these before shipping source. |
| [Workspace](workspace-recipe.md), [inbox](inbox-recipe.md), [reading](reading-recipe.md) | The six Board, Inbox and Page captures explain the quiet current destination, flat grouped rows, metadata wrapping and single reading column. | Preserve one working surface and one principal action. Atlas needs sorting and field validation, not a copy of Fable's task actions. Give optional details less space before clipping values. |
| Astro Starlight and `scripts/site-assets.mjs` | Navigation, Pagefind, generated guides, HTML specimens, light/dark shell and static Pages hosting already work. | Reuse a preview renderer for installed source. Use Primer’s Geist type and semantic colors throughout the shell. Keep React inside isolated previews so guides can run without it. |
| `scripts/pack-design.py`, GitLab and Pages | Reproducible ZIP, file digests, upstream comparison, token freshness, public contract fixtures, Node and Python tests, static link checks, production-only deployment rule. | Add schema and dependency checks, independent installs, keyboard, layout and accessibility checks and a bundle budget. No npm publication or Pages function is needed. |

## Ownership and tradeoffs

**Foundations stay portable.** Use the [kit](agent-kit.md) for HTML and framework-independent consumers. Keep terminal roles, desktop profiles, design screenshots, type and control exports intact. The optional [React installation](react.md) delivers editable source. Applications still own state, routing, data, permissions, validation and upgrades.

**Use shadcn as a distribution and composition pattern.** A static [namespaced registry](https://ui.shadcn.com/docs/registry/namespace) with explicit [item dependencies](https://ui.shadcn.com/docs/registry/registry-item-json) fits GitLab Pages. Use a directory below the configured UI alias and relative sibling imports. Reuse the existing stylesheet for base controls. No second variant system, global reset, npm package, or global utility function is required. Consumers review source diffs because local edits can diverge.

**Use Radix for floating interactions.** [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) and [Base UI Dialog](https://base-ui.com/react/components/dialog) both supply composable, unstyled accessible primitives with portals and focus control. [Base UI](https://base-ui.com/react/components/combobox) has a compelling built-in combobox and also offers a drawer. Tally already uses Radix, and its trigger composition and modal/non-modal primitives cover this release. Install only the individual Radix packages the item needs. Adding both libraries would duplicate overlay and focus conventions. Revisit the choice with a real searchable selection workflow. Keep native buttons, inputs, single selects and tables. A command search filters actions in a dialog. A large server-paged grid or a general combobox needs its own specification.

**Keep Tailwind optional even for React.** Generating a [v4 inline theme](https://tailwindcss.com/docs/theme) allows utilities to resolve semantic roles at the element when the theme changes. Keep generic shadcn aliases scoped and [omit Preflight](https://tailwindcss.com/docs/preflight). The cost is a shared CSS file with more rules than an individual button requires. The benefit is one visual contract and a working install in plain Vite or an existing CSS application.

**Use Atomic Design for decisions.** Grade a native control on semantics, name and state. Grade a combination on how its children coordinate. Grade a table, dialog or palette on the task and focus path. Grade the template on a real workflow with long records, no matches and recovery. A taxonomy requires no runtime layer. Promote another pattern after observing the need across screens.

## Web Component pilot

[Dialog, Popover and Dropdown Menu](web-components.md) share the same specs and visual roles as their React counterparts. They add focus, positioning and keyboard behavior to the native [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) and [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). Use native HTML directly for buttons and inputs. Keep data grids and app state in the host.

A light DOM lets application-owned labels, forms, click handlers, focus outlines and theme scopes keep working. It also exposes the controls to host CSS. Scope conflicting resets and check the host's focus styles. Lit offers rendering and updates for components that own their templates. These three enhance existing markup, so a rendering dependency or shadow root would add work with little benefit. Reconsider if Primer starts owning complex reactive templates.

The separate `@primer-web` registry serves ordinary JavaScript and CSS with its own revision and dependency graph. An existing React application can keep `@primer`. Both implementations must pass the same workflow expectations. Keeping the pilot small limits the cost of maintaining two interaction implementations. Extend it after testing the same task in another host.

## Documentation model

The [registry explorer](/registry/) derives its file and package lists from the two published indexes. Shared dependencies appear once. This keeps the catalog tied to the artifacts that the CLI actually installs. The [registry tutorial](registry.md) and [enterprise workflow](enterprise.md) use the same small custom element. The company namespace is an example and stays out of Primer’s public registries.

Adapt the preview and installation flow from [shadcn](https://ui.shadcn.com/docs/components/button), parts and keyboard references from [Radix](https://www.radix-ui.com/primitives/docs/components/dialog), context-specific examples from [Polaris](https://shopify.dev/docs/api/polaris) and usage decisions from [Carbon](https://carbondesignsystem.com/components/button/usage/). Keep installation, example and implementation close together. An isolated preview gives the phone layout a real viewport and keeps portal content under the same theme. The accessible name, focus destination, token pairs and a misuse case are as important as the happy path.
