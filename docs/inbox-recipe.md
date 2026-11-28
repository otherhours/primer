# Inbox recipe

Use this for a queue of similar items that someone needs to scan, filter and open. Start the rows on one baseline. Use the title to identify each item and keep the source, time, estimate or status quieter.

![Fable task Inbox showing its toolbar followed by a dense flat list](design-screens/inbox-desktop.jpg)

**Read the desktop capture.** The view selector comes first. Search and channel filtering sit together above the list, with one emphasized creation action. The planning-horizon disclosure stays above the rows. Titles line up on the left, and optional details sit at the trailing edge. Faint separation is enough to scan successive items.

![Fable phone Inbox showing a compact toolbar and wrapped item metadata](design-screens/inbox-phone.jpg)

**Read the phone capture.** The title keeps its width. Supporting information can sit on a second line. Each group has its own small add action. Omit actions that make no sense for the product. A read-only news feed can open a story and offer Save without inheriting task completion, planning horizons or a creation button.

**Transfer.** Give a row one primary link or button and place independent actions alongside it. Make secondary actions keyboard- and touch-reachable. Use a native disclosure for a collapsed group. Preserve the selected filter or scroll location when returning from an item. For an empty search, show which filter can be cleared and a way to clear it.

**Specimen.** Copy [the inbox screen](screens/inbox.html). Keep its classes. In a Primer checkout the same file is `examples/screens/inbox.html`.

**Contract.** Use the `list-row`, `input` and `button` classes from the specimen. Their padding, gaps, type size, and target height are the `control.*` tokens. Use `color.text.base` on titles, `color.text.subdued` on metadata and `color.focus` for keyboard focus. Check a two-line title, a missing metadata field and a group with zero matches. No horizontal scrolling should be necessary to open or act on a row.

**Source.** Fable's Inbox planning-controls study. Desktop uses a long fixture and phone uses a typical one. [Review and desktop capture](https://gitlab.com/hyugin/tally/-/merge_requests/205) · [Pinned implementation](https://gitlab.com/hyugin/tally/-/tree/e7a496ed45b693054f118fe06c438cc793ff1b15)
