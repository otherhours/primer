# Reading Room — design refinements

Prioritized from the October 16 Station 6 review. These are proposed changes, not implementation authorization inferred from the rating request. No app changes were made during this review.

1. **Give each object type a clear presentation.** Notes should preview prose, Books should show useful reading properties, People should lead with identity and relationships, and Projects should communicate purpose and status. Replace generic icon art panels with useful content. Evidence: Favorites runtime view; shared `documentView` composition. Highest priority.
2. **Refine the reading typography and header.** Keep the comfortable measure and paragraph rhythm; test a quieter visual weight for long prose, enlarge secondary labels, and reduce the cover/header footprint when returning to an existing note. Evidence: Note runtime view and authored type scale.
3. **Keep navigation discoverable in the side pane.** Review the 649px layout before hiding every object label. Test a compact expandable navigation treatment. Evidence: the 740px breakpoint and live icon-only sidebar.

Separate preview follow-up: diagnose the cover image that failed to load during this review; the asset exists locally. This did not drive the design score.

Acceptance: re-review Favorites, Note, Book, Person, and Project in the actual side pane and at desktop width, using longer notes and enough objects to exercise density. Preserve the readable editor while improving object recognition. These are application changes; no shared Primer component exports are needed.

## Follow-up implementation

The user subsequently authorized continued iteration. All three design priorities above were implemented in `prototypes/reading-room/`: content-led collections, dedicated Book/Person/Project compositions, quieter document typography, a smaller cover treatment, named pane navigation, and a phone navigation menu. Core pages were reviewed at the actual pane width and desktop width, with phone checks for collections and reading. See the application's README for the exact evidence and remaining scope limits. The original 7/10 comparison report describes the earlier build.

The preview image failure was traced to a stopped local HTTP server. A detached loopback preview now serves the asset successfully; a readiness check returned HTTP 200. No shared foundation source or unrelated prototype was changed.
