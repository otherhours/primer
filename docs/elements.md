# Elements

Pick the smallest piece that solves the task. A native button with Primer’s CSS can submit a form. A dialog also needs to manage focus. A workspace shows how the editor, filters and table behave together.

## Choose what to copy

| If you need | Start with | What you get |
| --- | --- | --- |
| HTML and CSS for a whole screen | [Design kit](agent-kit.md) | Workspace, inbox and reading screens, control styles, drawer script, local Geist files and an offline checker |
| A dialog, popover or menu in an existing page | [Web Components](web-components.md) | Browser modules from `@primer-web` that add behavior to your own HTML |
| Typed components for React 19 | [React](react.md) | Editable source from `@primer`, including native controls and Radix interactions |
| A complete React example | [Workspace](/components/workspace/) | A ledger with filtering, sorting, commands and a record editor using fictional data |

The [two registries](/registry/) deliver source into your project. Your team reviews and commits those files, connects them to application data and chooses when to adopt changes. The [web foundations](web.md) also work independently of React, TypeScript and Tailwind.

## Find an implementation

- **Form controls.** Use native HTML with the kit’s button and field styles or install [Button](/components/button/), [Input](/components/input/) and [Select](/components/select/) for React.
- **Floating panels.** [Dialog](/components/dialog/), [Popover](/components/popover/) and [Dropdown Menu](/components/dropdown-menu/) have both Web Component and React implementations. Choose one implementation for each interaction.
- **Data and commands.** [Data Table](/components/data-table/) and [Command Palette](/components/command-palette/) ship as React source. The workspace installs both along with the other controls.
- **Page structure.** Copy the [workspace](workspace-recipe.md), [inbox](inbox-recipe.md) or [reading page](reading-recipe.md) for navigation, list rows and folio headers. Keep the classes from `styles/controls.css` when you adapt the markup.

## Check availability

The [component specs](/specs/) describe anatomy, roles, states and keyboard behavior. A spec marked `guidance` can inform an application’s own implementation. A spec marked `outline` needs further review. For example, [Badge](/components/badge/) has a catalog example and an outline, but neither registry ships a Badge.

For installable item names and dependencies, read the [React index](/r/registry.json) or [Web Component index](/r/web/registry.json). Compare the result with the [component guidance](component-guidance.md). For a team distributing its own controls, see [how to build a registry](registry.md).
