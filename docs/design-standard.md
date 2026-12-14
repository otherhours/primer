# Design with Primer

**Newton** is Primer’s default theme. It pairs Geist type with neutral paper surfaces and an orange accent in both light and dark appearances.

Choose a screen by what someone needs to do there. Open the closest recipe, compare its desktop and phone captures, then copy the matching HTML screen into your application. The Fable captures show how to arrange the content. Primer’s semantic roles give you the colors, type and spacing to use.

| Task | Recipe | Starting screen |
| --- | --- | --- |
| Switch destinations or compare groups | [Workspace](workspace-recipe.md) keeps navigation separate from the working surface. | [Workspace HTML](screens/workspace.html) |
| Scan similar items and act on one | [Inbox](inbox-recipe.md) aligns titles and keeps metadata and secondary actions quieter. | [Inbox HTML](screens/inbox.html) |
| Read or edit one item | [Reading page](reading-recipe.md) puts the title and prose in one column with supporting details available on demand. | [Reading HTML](screens/reading.html) |

Combine recipes when the task spans screens. An inbox inside a workspace keeps the workspace navigation. When a reader returns from an article, restore their place in the inbox.

## Make a choice

**Start with one paper surface.** Separate sections with headings and space. Draw a boundary when it helps someone identify a field, an independently actionable object or a floating layer. Aligned rows can share one surface.

**Give the accent one job.** In a saved view called **Project expenses**, give the current navigation item a quiet neutral fill and `aria-current="page"`. Use the accent for **New record**. In the editor, give that emphasis to **Save record**. Choose one accent at a time, keep vivid orange decorative and reserve critical colors for critical meaning.

**Let the content set the width.** Start with Geist and the interface roles. A table can use the available width. Paragraphs use the reading size and measure. Let long titles wrap and move optional metadata to another line when space runs out.

**Preserve the action on a phone.** Wrap controls and keep secondary actions reachable by touch. Compact icons still need the full touch target. An empty group can stay empty. When filters hide every result, explain how to clear them.

**Use artwork to identify a document.** Omit the cover slot if there is no artwork. Tie brief icon motion to a deliberate action and keep a static resting image for reduced motion.

## Apply the contract

1. In the design kit, search `contract.json` for a public role or component name. Each token has a `css` variable and a resolved `value`. Each component spec maps its parts and states to roles. Use the variables so appearance changes carry through.
2. Keep the screen’s classes. Load `tokens.css`, `styles/type.css` and `styles/controls.css` in that order. Preserve the path from the type stylesheet to `assets/fonts/` and keep both license notices. For a navigation drawer, load `styles/controls.js` after the markup or with `defer`.
3. Set `data-primer-theme="system"` on the document root and `class="primer"` on the application. Support explicit `light` and `dark` as needed. Connect links, controls and forms to the application’s own routing, shortcuts, icons and data model.
4. Use the web workspace roles at every browser width. A wide window still uses `workspace.sidebar`, `workspace.shell-gap`, `shell-radius.panel` and the `layout.*` content measures. Reserve `desktop.*` for applications that explicitly use the native desktop profile.

### Classes to keep

| Screen part | Classes |
| --- | --- |
| Shell and navigation drawer | `primer-workspace`, `primer-nav`, `primer-nav-toggle`, `primer-nav-backdrop` |
| Working surface and sections | `primer-main`, `primer-toolbar`, `primer-group` |
| Primary action | `primer-button` |
| Alternate emphasis | Add `primer-button-secondary`, `primer-button-outline`, `primer-button-ghost`, `primer-button-link` or `primer-button-destructive` to the button. |
| Smaller or larger button label | Add `primer-button-small` or `primer-button-large` to the button. |
| Labeled field and error | `primer-field`, `primer-input`, `primer-field-error` |
| List and row | `primer-list`, `primer-row`, `primer-row-title`, `primer-row-meta` |
| Document header and reading column | `primer-folio`, `primer-folio-art`, `primer-folio-copy`, `primer-folio-title`, `primer-reading` |

### Roles to look up

| Decision | Roles |
| --- | --- |
| Outer workspace and navigation | `color.shell.canvas` and `color.shell.panel` |
| Document, raised state and supporting copy | `color.background.base`, `color.background.strong` and `color.text.subdued` |
| Readable accent text | `color.accent.base` |
| Filled primary action | Pair `color.accent.fill` with `color.accent.on-fill`. |
| Visible keyboard focus | `color.focus` around the active control |

Keep the application’s existing framework. Two destinations may need only two links. Avoid raw color and length values and keep the `primer-` class prefix for classes the kit supplies. If several applications need the same new decision, propose a token or spec change in Primer.

## Look at the result

From the extracted kit, run `node check.mjs --verify` with a path to your application’s source directory. The checker verifies the snapshot and reports unknown names, raw colors and raw lengths. Then inspect the running application.

- Compare a populated screen and an empty or filtered screen with the recipe’s screenshots. Try a long title at desktop and phone widths.
- Reach primary and secondary actions with Tab and by touch. Open and dismiss a panel. Check where focus returns.
- Check both light and dark appearances. If anything moves, test with reduced motion enabled.

Record one design decision you carried over from the recipe and explain any intentional difference.
