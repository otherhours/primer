# Desktop artwork and interface icons

This is a reusable composition pattern for Wick, Tally, and Fable, not a shipped
Web Component API. Apps own the illustration files, destination registry and page
composition. Primer owns the shared visual conventions below. Tally and Fable can
adopt the pattern without changing their current themes or data flows.

## One quiet cover per destination

Use one decorative cover above the page heading. The title, description, status
and controls remain on the normal canvas below it, never over painted artwork.
Covers warm the workspace and make destinations recognizable; they do not convey
required information, simulate data, or compete with the user's work.

Use a restrained family of editorial illustrations: tactile paper, soft forms,
natural light, and a few related muted colors. Let the subject distinguish each
page rather than treating the same illustration as a different destination by
changing its tint. A project's approved artwork is the starting reference. Keep
UI accents and semantic status colors governed by the existing theme; imagery
may carry its own natural colors. Do not tint whole pages to match their cover.

The same asset can identify a destination in Home's recent-page cards. Keep one
app-owned registry of image URL and focal point, keyed by stable destination ID.
Complete the registry for every destination, including utilities and empty/error
states. Unknown routes must first resolve to a supported page. Do not create
separate art for each table row, dialog, or transient state.

### Geometry and behavior

- Start with a shallow, non-sticky cover, approximately 160px high on a spacious
  desktop; reduce to around 100px in short windows and 112px on narrow layouts.
  Adjust composition after checking the first useful content at minimum size.
- Align the cover with the page's content edges. Use the existing surface radius,
  not a separate card frame or heavy shadow. Keep breathing room before the title.
- Reserve the image's layout box before loading. Use `object-fit: cover` with an
  explicitly reviewed focal point. A wide source with a central subject band
  works for both shallow desktop headers and narrower cards.
- Scroll the cover with the page. Never let it consume the remaining flex height
  intended for records, tables, editors, or maps. A short window can scroll the
  page while a table retains its own explicit minimum useful height.
- Decorative images have empty alt text and are outside keyboard navigation.
  Avoid image captions that repeat the title. Do not animate, parallax, or autoplay
  covers. Text must remain readable if the image fails or is disabled.
- Review the same imagery against light and dark canvases. Avoid automatic dark
  overlays that muddy the artwork; use a separate dark asset only if necessary.

## Use an established icon family

Use **Lucide** for Wick interface icons, with the official package for the app's
framework. Other consumers can adopt the same semantic mappings. Import named
icons from a pinned version; do not load a remote runtime or the entire icon set.
Keep its upstream license with distribution notices. Sources:
[Lucide React](https://lucide.dev/guide/react/) and
[license](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

Use existing navigation sizing (20px icons in 44px targets), an approximately
1.75px consistent stroke, and `currentColor` from the semantic foreground role.
Do not draw replacement path geometry, copy paths into the product, or stretch
icons to fit a row. An app-owned semantic mapping may select components; it must
not become a second custom icon library.

| Meaning | Lucide icon |
| --- | --- |
| Home / project repository | House / GitBranch |
| Imported data / all tables | Archive / Table2 |
| People / music / movies | Users / Music2 / Clapperboard |
| Personal finance / wellbeing | Wallet / Dumbbell |
| Logs / utilities | NotebookPen / Wrench |
| Cleanup / maintenance | BrushCleaning / RefreshCw |
| Network / relationships / CI | Network / Workflow / GitPullRequest |
| Activity / preferences | Activity / Settings2 |
| Search / close / view actions | Search / X / Ellipsis |
| Navigation drawer / forward | PanelLeft / ChevronRight |

Icons beside visible labels are decorative (`aria-hidden`, not focusable).
Icon-only buttons require a meaningful accessible label and a visible keyboard
focus indicator. Do not replace labels with icons merely to fit more controls.
Actual charts, diagrams, brand marks and user content are not interface icons;
their custom SVG or other rendering remains appropriate.

## Delivery and review

Bundle image and icon assets locally for offline apps. Prefer compressed WebP or
an equivalent widely supported format, with a source manifest recording prompts,
provenance, and encoding. Keep art independent of credentials and remote services.
Load the current page's artwork and visible cards, not the whole collection.

Verify every destination has a decodable cover and that thumbnails use the same
registry. Inspect wide, minimum-height, and narrow layouts in both themes. Confirm
headings, actions, table scroll regions, modal focus, current-page markers and
keyboard shortcuts still work. Check that every remaining hand-authored SVG is
an actual visualization or brand asset, not an overlooked interface icon.
