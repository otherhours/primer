# Fable reference

## Actual sidebar and board study

Use **Fable · Actual sidebar and board** in the study library for the current application baseline. Its source lives in Fable, and it renders the actual sidebar, animated icons, virtualized board, cards and calendar using the existing local demo backend. Primer links to the Fable-hosted study and its source. See the [prototype guide](prototypes.md#fable-owned-application-studies) for the deployment dependency.

The older standalone references below describe their own dated sources and are not the current Fable component baseline.

Fable is a reference for labeled navigation, generous library/document spacing, restrained purple selection, and contextual reading tools. It keeps its own React components, themes, editor behavior, and object model. This work does **not** install Primer in Fable or change its appearance.

The local `../fable` checkout was read on November 1, 2026 at revision `71e9850b658be4def495d0a7d261b7ced052fd4c`, package version `0.1.0`, with a clean working tree. See the [desktop reference audit](desktop-reference-audit.md) for exact source lines, existing-image evidence, and limits. The rules generalized from both apps live in [desktop patterns](desktop-patterns.md).

## Page component study

The [Fable page component study](../../studies/prototypes/fable-page-study/index.html?design=2) compares the current page opening with three distinct treatments. Compact folio is the selected direction. It is a self-contained HTML prototype using Fable’s fixture, typography, artwork, labels, and actions. It can be opened directly from the filesystem; no preview server is required.

Compact folio keeps the cover beside the title at desktop width. On phone, a small landscape artwork sits above a full-width, two-line title, and expanded properties use a compact two-column inspector that keeps substantially more of the writing visible. The surrounding Fable shell and component content remain fixed. Type conversion, Tag objects, and card backgrounds are mocked proposals. The study records the design tradeoffs and remains separate from application integration.

## What to borrow

Fable keeps its labeled navigation beside the working area. Identity, search, and creation sit near the top; Library destinations are followed by object types, collections, tags, and recent objects; recovery/import utilities sit below the scrollable middle. That hierarchy suits a personal library with many named objects. Another app should borrow the separation of concerns, not reproduce all those groups.

Its toolbar offers breadcrumb and document actions while the page keeps a distinct title. Spacious library and document content contrasts with compact chrome. Contextual details and previews appear when requested, and the preview adapts to the remaining container width. Navigation protects pending writing and preserves the reader's location.

| Decision | Fable implementation | Portable interpretation |
| --- | --- | --- |
| Labeled navigation | 228px desktop; 212px at ≤1200px; 248px drawer at ≤900px. | Names and a small hierarchy stay discoverable; choose widths for the actual app. |
| Navigation row | 36px minimum height, 13px labels, 17px icons, 10px gap, 6px radius. | A compact reference. Use Primer's comfortable recipe where larger targets and more space are wanted. |
| Toolbar | 61px high, breadcrumb left, contextual actions right. | Keep orientation and tools separate from page/document headings. |
| Library | Generous page insets, 1120px maximum measure, 36px title in the appearance layer. | Let content breathe inside the space remaining after navigation. |
| Context | 310px object panel; preview becomes overlay below 1000px of container width. | Avoid squeezing three panes into an unreadable layout. |
| Secondary row action | Preview appears on hover and keyboard focus. | Every pointer disclosure also needs keyboard and touch access. |
| Save failures | Persistent unsaved/conflict message and recovery/export route. | Protect work before making navigation feel effortless. |

## Authored sources

| Area | Path relative to Fable |
| --- | --- |
| Shell, navigation, shortcuts, save/navigation guards | `src/App.tsx` |
| Geometry, sidebar rows, toolbar, responsive rules | `src/styles.css` |
| Warm-neutral surfaces, purple selection, editorial styling | `src/appearance.css` |
| Object detail and related content | `src/ObjectProperties.tsx`, `src/ObjectViews.tsx`, `src/objects.css` |
| Adaptive preview and its focus behavior | `src/PagePreview.tsx` |
| Modal focus containment and restoration | `src/useDialog.ts` |
| Reader choices and content styling | `src/ReadingPreferences.tsx`, `src/reading-preferences.ts`, `src/EditorPane.tsx` |

Source inspection and existing screenshots establish the reference anatomy. They do not prove live behavior on every browser, assistive technology, or native host.

## Candidate semantic mapping

This is a planning map, not a delivered adapter or an instruction to replace Fable's theme. Compare actual foreground/background combinations and preserve reading preferences before any adoption.

| Fable role or region | Primer candidate | Adoption consideration |
| --- | --- | --- |
| `--canvas` | `desktop.canvas` | Fable is warm paper; the open-canvas profile uses white/charcoal. A literal substitution changes the product. |
| `--sidebar` | `desktop.sidebar` | Navigation should remain distinct but recessive. |
| Toolbar surface | `desktop.toolbar` | Keep chrome separate from document paper. |
| `--paper` | `desktop.surface` | Use for the document or a real separate layer, not every section. |
| `--ink` | `desktop.text` | Verify document, toolbar, and control contexts independently. |
| `--muted`, `--subtle` | `desktop.muted`, `desktop.subtle` | Do not preserve low contrast just to match a screenshot. |
| `--line` | `desktop.separator` or `desktop.border` | Decorative hairlines and necessary control boundaries have different contrast requirements. |
| `--accent`, `--accent-strong` | `desktop.accent`, paired accent-fill roles | Primer violet is a related option, not an exact match to Fable's purple. |
| Selected navigation | `desktop.selection`, `desktop.selection-text` | Use a checked pair plus current-location semantics. |
| Keyboard focus | `desktop.focus` | Keep focus distinct from selection and readable on the selected fill. |
| Navigation geometry | `desktop.navigation.*` | Comfortable values intentionally differ from Fable's compact measurements. |

Object/category colors represent content and may remain app-owned. Fable's reading measure, presentation modes, page covers, and rich-text styles are not global shell tokens. Preserve the distinction between interface font and user-selected reading font.

## Gaps that must not become patterns

- The inspected appearance source supplies a light theme; a complete dark theme was not found. Primer's dark roles require a separate adoption and visual review.
- Visually active Library buttons lack `aria-current`. A consumer should supply current-location semantics instead of copying only active CSS classes.
- The mobile navigation drawer does not use the focus-management contract found in `useDialog` and `PagePreview`. A blocking drawer needs focus entry, containment, Escape behavior, and return.
- Some legacy names and literal colors remain in authored CSS. They are implementation history, not a reusable API.
- The existing screenshots are baselines, not fresh proof of this audit revision. Do not use them to assert save, import, or navigation behavior was tested here.

## If adoption is requested later

Start with one shell surface and decide whether to retain Fable's warm theme or adopt a Primer profile. Map semantic pairs before replacing values; add missing foundation roles in Primer first. Keep editor/layout behavior in Fable, preserve user reading preferences, and check pending-save/conflict navigation before and after the visual change. Then review Library, writing, preview, dialogs, and the mobile drawer with the same fixture, keyboard navigation, long titles, and both supported appearances.

Do not infer authorization to modify Fable from its use as a reference for Wick. The current deliverable is a shared pattern and an adoption map.
