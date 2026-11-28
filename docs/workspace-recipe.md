# Workspace recipe

Use this when the main job is navigating between destinations or comparing groups. In Fable's Board the sidebar establishes place, the toolbar establishes time, and the day headings lead directly into their contents.

![Fable Board on desktop with a quiet selected destination and several day groups](design-screens/board-desktop.jpg)

**Read the desktop capture.** The selected Board row uses a neutral fill. Today carries orange in the content. Individual tasks have a boundary because they can be opened or acted on independently. Day columns share one working surface. The plus belongs to its day. A day with no items can show just its heading and the applicable action.

![Fable Board on phone with a date strip above the selected day](design-screens/board-phone.jpg)

**Read the phone capture.** The date strip replaces the side-by-side day comparison. The selected day's contents get the width. An occurrence can be undone where it was recorded. Primary navigation stays reachable with touch.

**Transfer.** Use labeled navigation when there are several recurring destinations. Keep the current item stable when the sidebar becomes a drawer. Scope local filters and actions to the view they change. Close a drawer with Escape and restore focus to its opener. In a feed reader, sources may be destinations and dates may only be metadata. Use columns only when comparison is part of the job.

**Specimen.** Copy [the workspace screen](screens/workspace.html). Keep its classes. In a Primer checkout the same file is `examples/screens/workspace.html`.

**Contract.** Use `color.shell.canvas` outside the working surface, `color.shell.panel` for navigation, `color.background.base` for the page and `color.background.strong` for quiet selection. The Fable web recipe uses `workspace.sidebar` and `workspace.drawer-breakpoint`. The opt-in native desktop profile has its own dimensions. Spacing for the shell, navigation, groups, and rows is the `control.*` tokens, and each token's resolved value is in `contract.json`. Verify long navigation labels, an empty group, current state and keyboard access across the breakpoint.

**Source.** Fable's Board study, typical fixture, with a recorded occurrence on phone. The study control in the bottom corner belongs to the preview. [Review captures and source revision](https://gitlab.com/hyugin/tally/-/merge_requests/206) · [Pinned implementation](https://gitlab.com/hyugin/tally/-/tree/f15fcf90415f72bd525a537ac96e205c868d41f4)
