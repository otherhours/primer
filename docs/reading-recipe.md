# Reading page recipe

Use this when someone opens one object to read or edit. Start with the title, meaningful metadata and the body. Keep tools close to the document and give extended properties a disclosure.

![Fable Page with a small Sage cover beside its heading and a single prose column](design-screens/page-desktop.jpg)

**Read the desktop capture.** One sheet contains the cover, title, utilities and prose. The small illustration identifies the document without becoming a banner. Paragraphs stop at the reading measure even when the window is much wider. For an article, source and published date can occupy the metadata position. The editor toolbar and subpage controls belong to Fable.

![Fable Page on phone with landscape artwork above a full-width title](design-screens/page-phone.jpg)

**Read the phone capture.** Artwork moves into the metadata row. The title spans the next row, so a long name can use the full width. Utilities wrap underneath and the first paragraph is visible early. An article without a cover starts with its title and metadata and reserves no artwork space.

**Specimen.** Copy [the reading screen](screens/reading.html). Keep its classes. In a Primer checkout the same file is `examples/screens/reading.html`.

**Transfer.** Use the `folio-header` classes in the specimen. Size prose with `font.reading-size` and `workspace.reading-measure` (17px and 660px in this baseline). Use `workspace.desktop-art` for a covered desktop folio and `workspace.phone-art-width` and `workspace.phone-art-height` on phones. The phone switch is `workspace.folio-breakpoint`. Match each with its title role. Keep small UI controls on the interface scale. Use native headings and paragraphs. Where an article opens from an inbox, provide a way back and restore the reader's place.

**Check.** Compare a covered page, one without artwork and a long title. Look for a distinct reading column, useful first-screen content, reachable tools and stable focus on return. Check paragraph contrast and measure again in dark appearance.

**Source.** The captures show a disposable sample page created in the Fable Board study with authored fixture text and the Sage cover. The captures used the reviewed study build with source-tree digest `13c1bbbe0dfe0ffe411c64e409b5e2b33a3f63ae7d1770714fe6ab809a4d41a5`. The selected geometry comes from the Compact folio implementation. [Compact folio decision](https://gitlab.com/hyugin/tally/-/merge_requests/135) · [Pinned folio implementation](https://gitlab.com/hyugin/tally/-/tree/7be1d82770f9ee33477634ca65bcc78a85ee93af) · [Capture study](https://gitlab.com/hyugin/tally/-/merge_requests/206)
