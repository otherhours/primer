# Dashboards

Dashboard pages are application-owned HTML. Primer still does not ship charts, cards, or a shell. These rules keep Vite pages on the same vocabulary while Notion databases move to Supabase: sand surfaces, one brown series, status color only for status, and the number written next to the mark.

Build each page as static HTML with Vite. Import the token and type stylesheets, set `data-primer-theme` on `<html>`, and put `.primer` on the page root. See [web usage](web.md) and [type rules](type.md).

## One question per page

A page answers one question: what changed, what ranks, what is late, what is missing. The title is an `h1` or `h2` in Outfit. One sentence under it, in `.primer-small.primer-muted`, says the grain of the data (which table, which window, when it was read).

If a second question needs its own filters, it is a second page. Do not stack unrelated charts because they share a database.

Notion databases become tables first. Add a chart only after the table can answer the question. A colored Notion select is a label, not a palette entry.

## Page structure

| Region | Treatment |
| --- | --- |
| Page | `color.canvas`. Dark is the default. |
| Section gap | `space.6` (32px). |
| Panel | `color.surface`, 1px `color.borderSubtle`, `radius.medium`, padding `space.4`. |
| Panel title | `.primer-title` or `.primer-small` in `color.text`. |
| Panel note | `.primer-small` in `color.muted`. |
| Gap inside a panel | `space.3` between title, chart, and source line. |
| Filter row | Text and borders only. No filled chips. |

`color.raised` is for a hovered row, not a default card. `color.accentFill` is for a rare action, never a chart area or a metric tile. Keep the content column near 1120px so a line chart does not stretch past the point where slope is readable. Below 720px, stack panels in one column.

## Figures

Figures use tabular numerals, which `.primer` already sets. The value is the heading; the unit and the comparison sit beside it in `.primer-small.primer-muted`.

| Piece | Rule |
| --- | --- |
| Value | Outfit, weight 600 or 800. Do not put the unit inside the big glyphs. |
| Unit | `color.muted`, same baseline or the line under the value. |
| Comparison | A word plus a number: “+12 vs last month”. |
| Direction | `color.success`, `color.warning`, or `color.error` only when the direction has a meaning. Repeat the meaning in text. |
| Missing value | An em dash in `color.muted`. Never `0` for unknown. |

Show two to four figures. A fifth figure is a table row. Do not color the whole tile to match the delta.

## Which mark

Pick the mark from the question. Position carries the value. Color names the series or the status.

| Question | Mark | Avoid |
| --- | --- | --- |
| Change over time, one measure | Line. Points only when the series is short. | Area fill behind a single line. Dual axes. |
| Change over time, two or three measures | Lines, directly labeled at the end. | A legend far from the lines. Stacked area unless the parts sum to a meaningful total. |
| Rank | Horizontal bars, sorted. | Vertical bars with rotated labels. |
| Part of a whole, up to four parts | Horizontal stacked bar or a labeled table. | Pie, donut, gauge. |
| Distribution | Histogram in sand, one brown mark for the median or threshold. | A smoothed curve with no bins. |
| One row against a target | A number and a short bar from zero to the target. | A radial gauge. |

Bars start at zero. A broken axis hides the comparison the bar exists to make. Time axes may be cropped to the window stated in the page note.

More than three series means the chart is the wrong chart. Split into small multiples that share a scale, or return to the table.

## Series color

Order is fixed so the same measure looks the same on every page.

| Slot | Dark | Light | Use |
| --- | --- | --- | --- |
| Primary | `--primer-color-accent` | `--primer-color-accent` | The measure the page is about. The role switches with the theme. |
| Secondary | `--primer-palette-sand-300` | `--primer-palette-sand-500` | A comparison series. |
| Tertiary | `--primer-palette-sand-500` | `--primer-palette-sand-800` | A baseline or a third series. |
| Status | `--primer-color-success`, `--primer-color-warning`, `--primer-color-error`, `--primer-color-info` | same roles | Only when the datum is that status. |

Palette steps do not change with the theme. Read the secondary and tertiary steps from `[data-primer-theme]`. The accent and status roles already resolve.

Marks must clear about 3:1 against `color.canvas` and `color.surface`. Text on the chart uses `color.text` or `color.muted` and must clear 4.5:1. Do not place `color.subtle` on a mark label.

Do not invent a hue per Notion select, tag, or Supabase enum. Status roles stay semantic: green is success, amber is warning, red is error, blue is info. A category that is not a status is brown, sand, or a label.

Intensity (counts, heat) uses a sand or brown sequence from light to dark, one hue. A diverging scale is allowed only for a signed deviation from a stated midpoint: `color.error` on one side, sand in the middle, `color.success` on the other. Label the midpoint.

## Axes, grids, labels

- Horizontal gridlines use `color.borderSubtle`. No vertical grid, no chart border, no background tint inside the plot.
- Tick labels are `.primer-small` in `color.muted`. Four to six ticks. Skip a tick rather than collide.
- Direct-label a series at its last point when there are three or fewer. A legend is for a plot the label cannot reach, placed at the top of the panel, swatch then name.
- Swatches are 8px squares, `radius.small`.
- Stroke width is 1.5px for the primary line and 1px for the others. Bars have no stroke.
- Points are 4px. The focused or selected point may grow; it does not change hue.
- Tooltips use `color.surface`, a `color.border` hairline, padding `space.2`, and `.primer-small`. One series name, one formatted value, one date. Do not repeat the whole dataset.

Format dates and numbers once per page. Prefer a short month-day on axes and a full date in the tooltip. Thousands separators and a fixed precision belong to the measure, not to the chart library default.

## Tables

The table is the accessible form of the chart and, for a Notion port, often the only view you need.

- Header: `.primer-small`, `color.muted`, weight 600, bottom border `color.borderSubtle`.
- Body: `.primer-body` or `.primer-small`, `color.text`. Numerics align right and stay tabular.
- Row padding: `space.2` vertical, `space.3` horizontal.
- Hover: `color.raised` on the row, not a new text color.
- Selected row: a 2px `color.accent` inset on the start edge, plus `aria-selected`.
- Status: text label first. A status color may tint the label. It does not replace the word.

Put the source table on the page, directly under the chart or behind a disclosure that is open by default when the chart summarizes fewer than about twenty rows. Sorting and filtering update both.

## States

| State | Show |
| --- | --- |
| Loading | The panel title and a `color.muted` line: “Loading invoices.” No shimmer, no grey chart skeleton. |
| Empty | The title and one sentence naming the filter that produced nothing. |
| Stale | The page note carries the read time. If the read failed, say so in `color.warning` text. |
| Error | `color.error` text and the sentence. Do not draw a partial chart from a failed query. |
| Overflow | A table paginates. A bar chart shows the top rows and a last row “N more”. |

## Motion and keyboard

Transition a filter change in `motion.fast` (120ms) on opacity or a single stroke. No path-draw intro. `.primer` already drops animation under reduced motion; chart code must do the same.

Interactive marks are buttons or links with a visible `color.focus` outline (2px solid, no glow). Arrow keys move within a chart; Enter or Space activates the mark the tooltip describes. The table remains reachable in the same tab order.

## Leave these out

- A second brand hue, a purple or blue gradient, or a categorical rainbow.
- Pie, donut, gauge, 3D, and dual-axis charts.
- Drop shadows, glass, and large accent fills.
- Colored filter chips that compete with the data.
- Sparklines with no printed value.
- Decoration that does not name a measure, a series, or a status.

Chart drawing stays in the app. SVG is the default: text stays in Outfit, contrast stays in CSS variables, and the same node can take a focus outline. Read series colors from the custom properties (`--primer-color-accent`, `--primer-color-muted`, and the status roles) so a theme switch repaints the page.
