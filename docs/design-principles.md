# Design principles

When someone scans a ledger, the amounts should line up. When they edit an expense, **Save record** should be easy to find. **Newton**, Primer’s default theme, uses the same neutral paper surfaces, Geist type and orange accent for both tasks. What changes is where you direct attention.

## See it in the workspace

Open the [Atlas sample workspace](/components/workspace/). The records are fictional and edits reset on reload.

1. **Find the next action.** In **All records**, set **Category** to **Travel**. The current destination keeps a quiet background. The orange **New record** button stays easy to find, even when the list changes.
2. **Follow the emphasis.** Choose **Central Station**. The editor gives **Save record** the accent while **Cancel** stays visible. Press Escape and check that focus returns to **Central Station**.
3. **Keep a way back.** Open the row’s actions menu and choose **Archive**. The last matching row disappears. Focus moves to **Search records** and the empty table offers **Clear filters**. You can restore the expense from **Archived**.

Now imagine adding a saved view called **Project expenses**. Put the view name alongside the other destinations and mark it current when selected. Keep the filters visible so someone can tell which expenses the total includes. The application decides [who can edit the data](enterprise.md) and where to save it.

## The selected direction

Primer takes its visual language from Fable. The [source decisions](fable-foundations.md) explain which settings Fable used at runtime and where Primer adjusted contrast.

- **Group related information.** Start with one paper surface. Use a heading and space to separate groups. Give the outer shell, inner canvas, document and floating panels distinct jobs. A table can use alignment to group values without a card around each row.
- **Choose one accent.** Orange is the default. Brown, violet, green, amber, blue, pitch and sage are alternatives. Reserve red for critical meaning. Use a label or symbol to carry meaning when color is unavailable.
- **Respect appearance settings.** Start new applications in system mode and support explicit light and dark choices. Keep the hierarchy legible in both appearances.

## Primitives and roles

Primitives define available colors, sizes, weights, spacing, radii, durations, easing, opacity and elevation. A semantic role tells you when to use one. Start with the decision you need to make and find its role in the [token explorer](/tokens/explorer/).

| Decision | Role |
| --- | --- |
| Show a record name, supporting category or quieter detail | `color.text.base`, `color.text.subdued` or `color.text.subtle` |
| Emphasize a label or icon | `color.accent.base` |
| Fill the primary button and set its label color | `color.accent.fill` with `color.accent.on-fill` |
| Draw a boundary needed to identify a field | `color.border.base` |
| Separate rows that remain clear without a line | `color.border.subdued` |
| Show keyboard focus | `color.focus` |

Primer checks foreground and fill pairs across supported accents in light and dark themes. Keep each pair together. Reserve Fable’s vivid orange, `color.accent.vivid`, for decoration such as the Atlas mark. It lacks the contrast guarantees needed for text, controls, focus indicators and charts.

### Two-palette model: signature vs. reading

When one product needs both recognizable brand marks and calm 8-hour reading surfaces, split the same green + warm-earth structure into a paired kit rather than forcing one saturation level to do both jobs. Primer keeps `orange` as its default accent; these paired palettes are opt-in alternates.

| Kit | Pair | Accent selector | Warm companion | Use |
| --- | --- | --- | --- | --- |
| **Signature ("Home")** | Pitch Green `#2b7a53` + Brass Gold `#e2c25b` | `[data-primer-accent="pitch"]` | `palette.brass` (`#e2c25b` dark, `#7a6318` light) | Logos, avatars, brand marks, terminal badges, key headings and high-recognition accents |
| **Reading ("Away")** | Sage `#98b992` / `#b1cba8` + Terracotta `#d9956b` | `[data-primer-accent="sage"]` | `palette.terracotta` (`#d9956b` dark, `#8f5130` light) | Long-session dark UIs, links, prose trim and secondary chrome where saturation fatigues the eye |

The contrast guarantees still apply to every interactive role. `#2b7a53` passes `4.5:1` with white text as a filled control (`5.24:1`), so it works for `color.accent.fill` and decorative `color.accent.vivid`, while dark-mode text and focus lift to `#5cb98a`. On light surfaces, `#e2c25b` drops to `#7a6318` and `#d9956b` drops to `#8f5130` so readable text stays above `4.5:1`. Because `palette.*` becomes internal in 1.0, consume the accent through `color.accent.*` roles and keep the warm companion hexes in brand assets or explicit secondary accents.

## Space, shape, and density

Use the 4px spacing scale. A 20px icon needs a touch target of at least 44px. On a phone, reduce outer margins and let controls wrap before giving up labels or touch area.

- The [workspace](workspace-recipe.md) uses 272px for labeled navigation. At 860px and below, the destinations move into a named drawer. Keep the current location clear when the drawer closes.
- The [reading page](reading-recipe.md) uses Fable’s Compact folio. On desktop, 112px artwork sits beside the title. On a phone, 68×40px artwork sits above a full-width title. Omit the artwork slot when there is no cover.
- Keep [reading type](type.md) independent of interface density. Geist starts at 15px for the interface. Prose uses the 17px reading role and a 660px measure. A ledger can use the full working width.

## Motion

Use short transitions to show a change of state. Fable’s navigation icons play on activation or when an inactive destination becomes current. An initially selected item stays still. Hover and focus leave the icon at rest. Each activation restarts the timeline, which plays once and returns to rest. With reduced motion, keep the resting image throughout. See [icon motion](icon-motion.md).

## Review the behavior

Try the same task by keyboard and touch. Check visible labels, tab order and where focus lands after closing a panel. Inspect disabled, loading, invalid, empty and failure states. If a filter hides every record, offer a way to clear it. If saving fails, keep the edited values available.

Use [component guidance](component-guidance.md) for interaction details and [design review](design-review.md) to test the finished screen. The [implementation options](elements.md) share these decisions across web stacks. [Terminal roles](terminal.md) carry them into text interfaces.
