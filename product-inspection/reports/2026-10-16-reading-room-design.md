# Reading Room versus Capacities — design review

Inspected October 16, 2026. Scope: Station 6, visual design, with a subjective comparative rubric. This is not a full product, accessibility, or feature-parity audit.

The Reading Room direction is promising, especially for comfortable reading. The current build does not yet surpass Capacities as a coherent object-based application: the collections and object-specific page compositions are much less developed than the note page.

| Design dimension              | Reading Room | Capacities |
|:------------------------------|-------------:|-----------:|
| Reading comfort               |         8/10 |       8/10 |
| Warmth and visual personality  |         8/10 |       7/10 |
| Clarity of object types        |         6/10 |       9/10 |
| Library and navigation design |         6/10 |       8/10 |
| Overall design judgment       |         7/10 |       8/10 |

These are design judgments calibrated to this user's stated goal, not measured usability results. Capacities' scores are based on official published screens and documentation; no claim of a hands-on comparison is made.

### Station 6 — Visual design: YELLOW (7/10)

- Pages reviewed live: Favorites and the selected Note, 649 × 893, light theme. Earlier 1280 × 720 paper/evening and narrow review screenshots provide secondary evidence. Craft is consistent; visual character is strongest in the document. The app's collection composition is less distinctive than its stated reading-room ambition.
- Design source: selected raster mockup, reachable locally; no Figma source supplied.
- [verified, runtime/source] The note uses strong heading hierarchy, restrained warm colors, comfortable paragraph spacing, and adjustable measure. The authored default is 18px / 1.72 with a 700px maximum prose area. This supports the reading goal. Evidence: `prototypes/reading-room/styles.css`, `.editor`, `.document`, and `output/reading-room-review/paper.png`.
- [verified, runtime/source] Favorites gives generic Note symbols large, mostly empty art regions. Book covers are more informative, but ordinary notes consume a similar visual footprint without equivalent content. The layout feels spacious without helping the reader distinguish the notes. Evidence: `evidence/2026-10-16/reading-room-favorites.png`; `.card-art` is 152px, 140px at the narrow breakpoint. Lens: aesthetic and minimalist design.
- [verified, source and published reference] Different object types share the same authored document composition; schemas change properties, but not the overall presentation. Capacities documents distinct Profile, Index card, Standard, and Encyclopedia layouts. Its published Profile screen foregrounds the person and their properties. The prototype needs equivalent deliberate compositions for its core types. Evidence: `app.js`, `schemas`, `documentView`; [Capacities page layouts](https://docs.capacities.io/reference/page-layouts).
- [verified, runtime/source] At the inspected pane width, sidebar text labels disappear and secondary property controls are very small. The icon-only view saves space but asks users to remember object symbols. Evidence: live 649px view; `styles.css` breakpoint at 740px. Lens: recognition rather than recall.
- [verified, runtime/source] Cover, title, subtitle, metadata, and their spacing occupy a substantial portion of the initial note view. The top of a frequently reopened note should expose more prose. Evidence: current editor screenshot and earlier desktop screenshot. Lens: aesthetic and minimalist design.
- [verified, runtime] The cover image did not load in this review; its file is present on disk. The cause was not diagnosed. This is recorded as a preview issue and excluded from the comparative visual score.
- Intentional deviations: larger prose than Primer's general body rule; app-owned components and layouts. No shared foundation defect is implied.
- Not inspected: Capacities account-specific settings, interaction speed, large real libraries, exhaustive keyboard/screen-reader behavior, performance, backend, or feature completeness. The sample does not establish which product is objectively easier to use.
- First move: make collection cards and detail compositions communicate the object's type and useful content before adding more decoration.

Evidence sources: [Capacities interface overview](https://docs.capacities.io/reference/user-interface), [published overview screenshot](https://docs.capacities.io/_ipx/_/reference/media/user-interface/overview.png), [published Profile screenshot](https://docs.capacities.io/_ipx/_/reference/media/profile-page.jpg), local authored source, selected mockup, and saved runtime screenshots.

Next changes: [design work order](../work-orders/2026-10-16-reading-room-design.md).
