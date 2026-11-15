# Fable · Page component study

Open `index.html` directly. This is one self-contained HTML document: the Geist fonts, Fable artwork, icons, styles, fixtures, and local interactions are embedded or authored inline. It does not need a server, installation, account, network connection, or backend.

## Review paths

- Use keys `0`–`4`, the treatment tabs, or these URLs to inspect the treatments:
  - Current: `index.html?design=0`
  - Editorial opening: `index.html?design=1`
  - Compact folio: `index.html?design=2`
  - Paper card: `index.html?design=3`
  - Experiment: `index.html?design=4`
- Select Phone for the 390 × 844 scene, or add `&viewport=mobile` to a direct link.
- Compare Experiment with Current, or place the Editorial opening and Compact folio side by side on phone.
- Preview Page, Person, Service, Reference, and proposed Tag objects. Expand Properties and More, switch light/dark appearance, and inspect the five card backgrounds.
- Use the page outline to jump between sections. The selected reading passage survives view changes.

## Scope

The component boundary is Fable’s page detail surface: cover, title, page utilities, type and saved metadata, optional properties, editor controls, body, and footer actions. The surrounding Fable shell stays fixed, including its sidebar, top bar, phone navigation, fonts, terminology, content, labels, and actions.

The body is the existing `reading` sample from Fable’s `packages/dovli-core/src/seed.ts`. The Sage artwork comes from Fable’s existing cover artwork. Object conversion, card backgrounds, and Tag objects are visually mocked proposals rather than current Fable capabilities. There is no editor, data model, routing, persistence, API, authentication, or production integration in this study.

## Direction

Compact folio is the selected direction for now. It keeps the cover and title together on desktop. On phone, a 68 × 40 landscape artwork sits above a full-width, two-line 27px title, followed by page actions and writing.

Expanded Person, Service and Reference properties use a denser two-column inspector with 44px field targets. The Service/Reference property block fell from 180px to 94px; the first body table moved from 491px to 389px from the document top. With Page properties closed, the body now starts at 283px while retaining the 350px reading measure. Experiment remains available as a complementary paper-sheet treatment; its bounded 100/100 rubric score is not directly comparable and does not override the product choice.

## Fable handoff

[IMPLEMENTATION.md](IMPLEMENTATION.md) defines the Compact folio visual contract and exclusions. The same implementation prompt is available from the collapsed **Implementation handoff** section in the rendered study, with a local copy button. Open `index.html?design=2#implementation-handoff` to jump directly to it. The prototype remains the source of visual intent; Fable remains the source of product behavior and data.

## Validation

The study was rendered and reviewed at its fixed desktop and phone sizes in both themes and all five card backgrounds. Compact folio’s phone title now wraps to two lines at the full 350px width; its property fields remain 44px tall without horizontal overflow. Checks covered title and content parity, reading measure, object-type fields, menu behavior, keyboard focus, passage preservation, light/dark contrast, phone hit heights, phone-sized browser overflow, and comparison scrolling. The frozen Experiment rubric was subsequently confirmed at 100/100 by an independent review.

This is a visual exploration only. Application integration and production editor verification remain separate work.
