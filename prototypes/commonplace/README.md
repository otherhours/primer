# Commonplace — connected knowledge concepts

Open `index.html` in a desktop browser. Everything is local; no installation or external assets are required. The review strip switches the three directions. Each opens on the Book hero screen. Use Today, Books, New object type, and the diamond in the header to visit the daily workspace, browser, type setup, and component sheet. Search opens with Command/Ctrl K or the sidebar control.

## Three directions

- **Editorial:** a warm reading room. Ivory paper, Georgia document typography, olive accents, generous margins, and restrained rules. The author's contextual profile sits beside the writing like a marginal annotation.
- **Quiet precision:** an efficient research instrument. Cool neutrals, Arial typography, a tighter document, crisp boundaries, and an explicit property grid. A consistent compact toolbar anchors retrieval and organization.
- **Personal studio:** a welcoming creative workspace. Soft lavender, bundled Outfit typography, a rounded title panel, expressive object symbols, and gently grouped properties. The document retains a calm, uncluttered measure.

These palettes and typography are deliberate, user-requested application-level explorations beyond Primer's brown/sand/Outfit identity. No shared tokens or typography were changed. The three concepts use one authored component vocabulary to maintain consistent interactions; they are not Primer component exports.

## Review paths

1. Read The Dispossessed. Edit the rich notes; hover a paragraph to reveal its block control. Type `/` in a note to open the insert menu.
2. Open Author and select a Person. The profile shows backlinks from the Book's author property and inline reference, and from the daily note. Change status, rating, and finished date.
3. Open Today. Capture a thought, edit the daily note, and check upcoming tasks.
4. Open Books. Search, filter by status, change sorting, switch table/gallery, and open a book. Search nonsense to inspect the empty state. Create a sample book.
5. Open New object type. Review properties, the Author reference restricted to Person, presentation choices, and advanced settings.
6. Press Command/Ctrl K. Type to filter and highlight matches; use arrows to change selection and preview, Enter to open, Escape to close. The dialog confines Tab navigation.
7. Open the diamond for typography, palette, navigation, property links, cards, empty writing, and save/connection states. Click the cloud icon to toggle an offline message.

## Scope and evidence

Source-verified: all five screen compositions for each theme, component sheets, keyboard handlers, filters, local note storage, reference/profile flows, status/date/rating editing, and simulated save feedback. Desktop target is 1440 × 1000 with responsive fallback rules.

Note edits persist in browser storage, shared between directions. Other prototype changes are session-only. Type settings, saved views, task completion, block insertion, and connection feedback illustrate interactions rather than a complete production data model. There is no cloud backend. Drag handles open a block menu; reordering is not implemented. Book covers are original typographic placeholders. Secondary book rows reuse the illustrative reading-note composition. The sample product's 24-book total in navigation represents a larger workspace; eight authored books are available to browse.

Validation: `node --check prototypes/commonplace/app.js`, `npm run prototypes:build`, and `npm run verify` passed (52 repository tests). Browser rendering and interaction QA were not completed: the environment denied a local HTTP server and browser policy blocked file URLs. No screenshots or visual-verification claims are included.
