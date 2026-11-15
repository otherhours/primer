# Compact folio implementation handoff

Selected treatment: **Compact folio** (`index.html?design=2`).

This document is the bridge from the Primer study to Fable. The prototype is visual intent; Fable remains the source of truth for component behavior, data, persistence, routing and editor integration.

## Visual contract

### Desktop

- Keep the existing Compact folio composition: artwork beside the title, metadata above the title, and page utilities beneath the title/artwork block.
- Preserve the 660px prose measure and existing Fable typography.
- Preserve the existing utilities, editor controls, properties and footer actions.

### Phone

- Give the title the full 350px reading width and target a clean two-line wrap for the representative title.
- Use a small landscape artwork—about 68 × 40px in the fixture—aligned with the Type metadata rather than reducing the title column.
- Keep page utilities beneath the title and artwork.
- When Person, Service or Reference properties are expanded, use a denser two-column property inspector instead of a long single-column block.
- Put each property label inside its field card and retain 44px field targets.
- In the representative fixture, the page body starts around 283px from the document top with Page properties closed. Expanded Service/Reference properties add about 94px, placing the table around 389px rather than the previous 491px.
- Keep the 350px reading width with no horizontal overflow.

## Preserve

- Existing Fable content, labels, metadata, available actions and editor behavior.
- Existing Geist body typography and reading rhythm.
- Existing Fable tokens, light/dark appearance, semantic colors and focus conventions.
- The surrounding app shell and navigation.
- Keyboard access, visible focus and logical focus restoration.

## Exclude from this implementation

- The study wrapper, treatment tabs, comparison controls, review scores and rubric accordions.
- Proposed object-type conversion behavior.
- Proposed Tag objects.
- Proposed configurable paper/card backgrounds.

Those capabilities need separate product and data-model decisions.

## Verification

- Compare desktop at the intended scene size and phone at 390 × 844.
- Check Page with properties closed and Person, Service and Reference with properties expanded.
- Check light and dark appearance.
- Confirm the title wraps to two lines, artwork does not reduce title width and properties do not cause horizontal overflow.
- Confirm the first body table remains visible in the phone scene with expanded properties.
- Confirm all property controls keep at least 44px hit height and visible keyboard focus.
- Preserve every existing page action and the real editor behavior.
- Run the affected Fable tests and required repository checks before handoff.

## Copy-ready prompt

```text
Implement the selected Compact folio treatment from the Primer Fable page study.

Source study:
<PRIMER_REPO>/prototypes/fable-page-study/index.html?design=2
Read the adjacent README.md and IMPLEMENTATION.md before editing.

Treat the Primer study as visual intent, not production code. Use Fable's existing React components, editor packages, tokens, typography and behavior.

Primary target files:
- apps/client/src/components/library/object-document.tsx
- apps/client/src/components/library/library.css
- apps/client/src/components/library/object-properties.tsx
- packages/dovli-editor/src/FablePageEditor.tsx
- packages/dovli-editor/src/editor.css

Preserve all existing page content, labels, metadata, actions, editor behavior, data, routes, sidebar, top bar and mobile navigation.

Implement the Compact folio presentation:

Desktop:
- Keep the artwork beside the title with metadata above it.
- Keep utilities below the title/artwork opening.
- Preserve the 660px prose measure.

Phone:
- Give the title the full 350px reading width and target a two-line wrap for the representative long title.
- Use a small landscape artwork around 68 × 40px, aligned with the Type metadata instead of narrowing the title.
- Keep utilities below the title and artwork.
- When Person, Service or Reference properties open, render a compact two-column property inspector with labels inside each field card.
- Keep every property field and action at least 44px tall.
- In the representative fixture, target the first table around 283px from the document top with Page properties closed and around 389px with expanded Service/Reference properties.
- Preserve the 350px reading measure with no horizontal overflow.

Use Fable's existing design system and responsive structure. Do not copy the prototype's HTML/CSS literally.

Do not implement the study wrapper, comparison controls, scores or review accordions. Do not implement proposed object-type conversion, Tag objects or configurable card backgrounds in this task.

Verify desktop and phone in light and dark appearance; Page, Person, Service and Reference states; keyboard focus; all property fields; and preservation of every existing action. Run the affected tests and required repository checks. Compare desktop and phone screenshots against the Primer study before declaring the visual work complete.
```
