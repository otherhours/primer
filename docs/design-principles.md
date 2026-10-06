# Design principles

## One meaning, several expressions

Inkline shares semantic roles, language, states, and interaction intent. Web pixels and terminal cells have separate layouts. A web dialog and a terminal confirmation serve the same purpose without sharing markup or input mechanics.

The identity borrows ink, feathers, quiet motion, and watchfulness from the raven direction. The Inkline sub-brand uses the Splitquill mark: two offset feather forms around a shared spine. Its angular geometry connects raven imagery with a common design foundation. The parent raven identity remains separate.

## Foundations

- **Color:** `canvas`, `surface`, and `raised` describe backgrounds. `text`, `muted`, and `subtle` describe readable foregrounds. `accent`, `accentStrong`, and `onAccent` describe primary actions. `border` and `focus` describe controls. Status roles are `success`, `warning`, `error`, and `info`.
- **Space:** web spacing is 0/4/8/12/16/24/32/48/64 px. Terminal spacing is 1/2/4 cells; pixel space is never blindly converted into cells.
- **Typography:** a system sans stack for prose and a system monospace stack for commands. No downloaded font is required. The `Inter` preference is used only if already installed.
- **Shape:** restrained 4/8/12 px radii and pills for badges. Terminal borders use character decoration with ASCII alternatives.
- **Motion:** 120/200 ms for feedback. Reduced-motion mode removes animation and transition.
- **Themes:** dark is the default; light supplies the same semantic contract. Avoid attaching meaning to literal palette names.

## Status and language

| Intent | Web | Terminal/scripts |
| --- | --- | --- |
| Success | Success badge or confirmation | `SUCCESS` plus check/plus |
| Warning | Warning text and a useful next action | `WARNING` plus `!` |
| Error | Field-level error or actionable alert | `ERROR` plus cross/x; nonzero exit code belongs to the app |
| Info | Context or neutral feedback | `INFO` plus `i` |
| Busy | Disabled action with `aria-busy`; progress | Progress line; interactive redraw only on a TTY |
| Empty | Explain what belongs here and offer an action | An explicit “No items” message |

Prefer “Create project,” “Save changes,” and “Delete workspace” to ambiguous verbs. State what happened, then the next useful action. Never imply successful remote work when a connection is missing. Live regions announce new outcomes, not every static card.

## Keyboard and navigation

Web tab order follows document order. Horizontal tabs support arrows and Home/End. Escape dismisses a modal; focus returns to its trigger. TUI apps should offer an obvious help action, consistent navigation keys, a visible selection, and a predictable escape/back action. Specific keybindings belong to the host framework; do not override shell or screen-reader conventions globally.

## Components and parity

| Pattern | Web implementation | Terminal implementation |
| --- | --- | --- |
| Action | Button helper and CSS | Application keybinding or prompt; use shared action language |
| Field | Label, help, validation helper | Host TUI input; same label and validation wording |
| Status | Badge and alert helpers | `status()` with explicit text |
| Container | Card | `panel()` |
| Data | Semantic HTML table | Width-constrained `table()` |
| Progress | Labeled native `<progress>` | `progress()` string |
| Sections | Keyboard tabs helper | Host TUI tabs/list; shared labels |
| Confirmation | Native dialog helper | Host prompt; explicit default and cancellation |

Inkline supplies styling and stateless terminal renderers. It does not replace a TUI framework's event loop, input editor, focus model, or screen management.
