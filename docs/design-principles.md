# Design principles

The product this system is for is a tool: dense, fast, keyboard-driven, and calm. Dark is the identity. Light mode uses the same roles and does not invent a second personality.

Brand is three choices, stored as tokens:

- **Sand** neutrals for canvas, text, hairlines, and hover fills.
- **Brown** as the only accent. It marks the primary action, the selected row, and keyboard focus.
- **Outfit** for everything except shortcuts, code, and numeric tables, which use the mono stack.

Do not add a second hue, a purple or blue gradient, or a serif.

## Color

| Role | Use |
| --- | --- |
| `canvas`, `surface` | Page and cards. In dark mode they are the same step. A hairline separates them. |
| `raised` | Hover fills and compact raised rows. Not a drop shadow. |
| `text`, `muted`, `subtle` | Readable foregrounds. Hierarchy is weight and size first; only secondary copy shifts to `muted`. |
| `accent`, `accentStrong` | Accent-colored **text** on a dark or light surface. |
| `accentFill`, `accentFillHover`, `onAccent` | The primary button. Fill is brown. Label is white. |
| `border` | Control boundaries. These clear 3:1. |
| `borderSubtle` | Hairlines on cards, lists, and shells. These are separators, not focus rings. |
| `success`, `warning`, `error`, `info` | Status text. |
| `dangerFill` | Destructive button fill, with white `onAccent`. |
| `focus` | A 2px solid ring. No glow. |

The published brown fill `#AD7F58` with white text is about 3.5:1, under the 4.5:1 bar this system enforces for button labels. `accentFill` is `#976E4D` so white text clears 4.5:1. Accent text stays the lighter brown (`#DBB594` in dark mode). Subtle text is `#86857D` rather than `#7C7B74`, which sits just under 4.5:1 on the canvas. Hairline `#2A2A28` is `borderSubtle`; control borders are a stronger sand step.

Treat brown as rare. One primary action per surface. Do not paint large regions with the accent fill.

## Space, type, shape, motion

- **Space:** 4/8/12/16/24/32/48/64 px. Product screens rarely need more than 32px inside a column. Terminal spacing stays in cells and is not a pixel conversion.
- **Type:** Outfit, with display weight 800 and tracking `-0.03em` for the largest titles. Body is 16px / 400 / 1.5. Mono chips and figure columns use tabular numerals.
- **Shape:** buttons and inputs are 4px (`radius.small`) and 40px tall. Compact rows are 32px. Cards are 6px (`radius.medium`). Badges and key chips use the same 4px corner, not a full pill.
- **Motion:** 120ms and 160ms, transform and opacity, standard ease. Nothing longer than 300ms. Reduced motion removes transitions.
- **Elevation:** pages and cards are flat. Dialogs, menus, and toasts get a hairline plus a layered shadow. The scrim is a dark translucent layer without blur.

## Layout

The app frame is a 240px sidebar, a fluid main column, and an optional 320px detail rail. Below 960px the rail collapses. Below 720px the sidebar collapses behind a toggle. Lists stay lists on small screens; they do not turn into cards.

## Language and status

Prefer “Add company,” “Save changes,” and “Delete Harbor & Co” to vague verbs. State the outcome, then the next action. Never imply a remote filing succeeded when the app has only updated local state.

| Intent | Web | Terminal and scripts |
| --- | --- | --- |
| Success | Badge or confirmation | `SUCCESS` plus check |
| Warning | Warning text and a next action | `WARNING` plus `!` |
| Error | Field error or alert | `ERROR` plus cross; the app owns the exit code |
| Info | Context | `INFO` plus `i` |
| Busy | Disabled control with `aria-busy` and a label such as “Saving…” | Progress line |
| Empty | What is missing, and one action | An explicit “No items” line |

Color does not carry status alone. Live regions announce new outcomes, not static cards.

## Keyboard

Tab order follows the document. Horizontal tabs use arrows and Home/End. Lists do the same vertically. Escape dismisses a dialog or menu and returns focus to the control that opened it. Show shortcuts as mono chips next to the action. The host app owns the key binding.

## What the system does not do

Inkline supplies tokens, opt-in styles, and stateless DOM helpers. It does not file accounts, store data, or replace a framework. React, Solid, Vue, or server-rendered markup can use the same class names. The helpers are a vanilla adapter, not a required runtime.
