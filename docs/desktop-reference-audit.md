# Desktop reference audit

This [design history](design-history.md) audit was recorded on **November 1, 2026**. Scope: navigation, window/page hierarchy, density, surface roles, contextual detail, and interaction conventions in the local Tally and Fable checkouts. Purpose: establish the [desktop patterns](desktop-patterns.md) before applying the labeled-navigation composition to Wick.

This is a source and existing-image audit, not a claim of production acceptance. `[verified: source]` identifies inspected authored implementation; `[verified: image]` identifies an inspected stored screenshot. The images are not fresh captures of the audited revisions. Live Tally and Fable interactions, native app chrome, assistive-technology behavior, and production data were **not inspected** in this audit. No changes were made to Tally or Fable.

## Reference identity

| App | Package version | Source revision | Working tree at inspection |
| --- | --- | --- | --- |
| Tally | `1.2.4` (`open-sunsama` package) | `64b3df5325f0155fa3d8dcf3f34a1a4124ec7d57` | Clean |
| Fable | `0.1.0` | `71e9850b658be4def495d0a7d261b7ced052fd4c` | Clean |

Paths below are relative to each named repository, ordinarily checked out beside Primer as `../tally` and `../fable`. Line references describe these revisions; reread current authored source before relying on them. Package versions alone do not identify an exact UI.

## Tally: persistent icon rail and bounded workspace

| Observation | Evidence | Consequence for Primer |
| --- | --- | --- |
| `[verified: source]` Desktop rail is 48px wide with 36px targets, 16px icons, 6px corner radius, 4px item gaps, and 8px vertical padding. There is no expanded/collapsed rail state. | `apps/web/src/components/layout/app-sidebar.tsx:47–60, 130–144, 165–180` | Record this as the compact icon-rail reference, not the comfortable default for Wick. |
| `[verified: source]` Main route links precede a short divider and planning/focus actions. Settings sits below flexible space. | `app-sidebar.tsx:63–102` | Separate destinations and utilities; keep position stable. |
| `[verified: source]` Links have accessible names and `aria-current`; the Focus action uses a button and `aria-pressed`. Tooltips appear to the right with a 300ms delay. | `app-sidebar.tsx:47, 130–144, 165–186` | Carry names and state semantics into both navigation variants. |
| `[verified: source]` Selection uses neutral `bg-accent` and foreground icons; inactive icons are muted. Tally's `accent` token is neutral, distinct from its theme-colored `primary`. | `app-sidebar.tsx:134–139`; `apps/web/src/index.css:35–45, 98–108`; `DESIGN.md:134–143` | Distinguish neutral interaction surfaces from brand accents. |
| `[verified: source]` Rail sits beside the content stack. Desktop canvas has a 6px outer inset and an 8px radius, separated from chrome by tone. | `apps/web/src/routes/app.tsx:179–203` | Navigation surrounds the work; avoid outlining every region. |
| `[verified: source]` The 44px desktop header holds filter/search/help/account utilities; 28px controls do not repeat global destination links. | `apps/web/src/components/layout/header.tsx:68–139` | Give the header a distinct role from navigation and the document title. |
| `[verified: source]` Light layers are cool gray chrome, pale canvas, and white cards. Dark layers are neutral near-black chrome/canvas/cards. | `apps/web/src/index.css:62–80, 123–142` | Reuse the surface hierarchy, not the exact product palette. |
| `[verified: source]` Rail/header appear at 1024px and above. Smaller surfaces use bottom navigation with two labeled destinations and 56px targets. | `apps/web/src/routes/app.tsx:181–203`; `apps/web/src/components/layout/mobile-bottom-nav.tsx:13–68` | A responsive shell may change mechanics while keeping hierarchy. |
| `[verified: source]` Optional calendar is 320px wide, closed unless explicitly saved open. Closing releases its full width and returns focus. Shortcut handling yields to editing and active modal layers. | `apps/web/src/components/app/right-panel.tsx:12–19, 43–67, 72–125` | Context appears on demand; an unused companion panel must not reserve permanent width. |
| `[verified: source]` Content uses 14/20px titles, 13px secondary controls, 11px metadata, 36px standard buttons, and 32px inputs. Single-day content is capped at 340px. | `apps/web/src/components/kanban/task-card-content.tsx:231–316`; `apps/web/src/components/ui/button.tsx:6–27`; `apps/web/src/components/ui/input.tsx:9–13`; `apps/web/src/components/kanban/day-column.tsx:318–363` | Density follows task structure. Compact task cards do not prescribe every app's forms or page spacing. |
| `[verified: source]` Shared shortcut definitions and handlers protect input, textarea, editable content, and the task workbench. | `apps/web/src/hooks/useKeyboardShortcuts.tsx:44–151, 496–515`; `apps/web/src/components/global-shortcuts-handler.tsx:30–95` | Define shortcuts once and let the active editing context own its keys. |

### Tally image evidence and limits

`docs/images/readme/board.png` and `docs/images/tally-lab/compact-board.png` were inspected. They show the narrow neutral rail, top utilities, rounded inset canvas, and open day columns. `[verified: image]` They also show older Calendar navigation and elapsed-time UI; current source has History/Email and the product charter specifies untimed focus. Use these files for composition evidence, not current labels, feature behavior, or pixel acceptance at the audited revision.

`DESIGN.md` is partly a measured recipe and partly an explicit product direction. Its bounded-day, recurrence, and weekly-review requirements are not evidence that those features have shipped. Its shortcut recipe still mentions editing actual time while the current charter says the web app has no time-spent controls. Current authored behavior takes precedence when reporting facts; product requirements remain requirements rather than verified implementation.

## Fable: labeled navigation and a quiet document area

| Observation | Evidence | Consequence for Primer |
| --- | --- | --- |
| `[verified: source]` Labeled navigation is 228px wide, 212px at widths up to 1200px, and a 248px overlay drawer at widths up to 900px. Desktop collapse removes the sidebar. | `src/styles.css:47, 504–523`; `src/App.tsx:250–269` | The labeled variant supports discovery and hierarchy; narrow screens need an intentional navigation mechanic. |
| `[verified: source]` Navigation groups identity/collapse, search, creation, Library routes, object types/collections, tags, recent objects, and bottom utilities. The middle scrolls while the footer remains separate. | `src/App.tsx:252–266`; `src/styles.css:85, 95` | Separate stable destinations, growing personal content, and utilities. Do not copy Fable's entire object hierarchy into unrelated apps. |
| `[verified: source]` Primary rows use 36px minimum height, 13px labels, 17px icons, 10px icon-label spacing, and 6px radius. Recent rows are brought to 36px/13px by the appearance layer. | `src/styles.css:76–90`; `src/appearance.css:28–35` | Record the compact reference separately from the new comfortable navigation roles. |
| `[verified: source]` Appearance uses warm neutral sidebar/canvas, white paper, dark ink, and muted purple actions/selection. | `src/appearance.css:3–15, 28–44` | Use neutral layers and restrained accents; the exact warm palette remains Fable-owned. |
| `[verified: source]` Toolbar is 61px high with breadcrumb/current-document actions. Page and document titles live in the content. Library content has generous insets, a 1120px maximum measure, and a 36px heading in the appearance layer. | `src/styles.css:111–115, 139–146`; `src/App.tsx:269`; `src/appearance.css:67–74` | Quiet chrome and expressive content titles are compatible; do not move every page label into permanent chrome. |
| `[verified: source]` Context is opened deliberately. Object context is 310px; PagePreview switches from split pane to overlay when its container is narrower than 1000px. | `src/App.tsx:290`; `src/objects.css:31`; `src/PagePreview.tsx:12–17, 51–54` | Adapt to remaining content width, not just total viewport width. |
| `[verified: source]` PagePreview focuses its close control, restores prior focus, and traps focus when it becomes an overlay. `useDialog` provides modal focus containment and restoration. | `src/PagePreview.tsx:19–44`; `src/useDialog.ts:3–20` | Inline context and modal overlays have different keyboard contracts. |
| `[verified: source]` Navigation flushes pending writing, guards against conflicts/save failures, and preserves object history and scroll position. | `src/App.tsx:87–112` | A calmer shell must not lose work while navigating. |
| `[verified: source]` CmdK, CmdN, Cmd-period, and Escape handlers yield to an active dialog. Secondary preview controls appear on hover or keyboard focus. | `src/App.tsx:134`; `src/styles.css:376–377` | Progressive controls and shortcut ownership are part of the pattern, not optional polish. |
| `[verified: source]` Opening/error states distinguish unavailable storage, saving, saved, and unsaved/conflicting writing, with an export recovery action. | `src/App.tsx:248–270` | Calm styling must preserve persistent, actionable failure messages. |

### Fable image evidence and limits

The stored Chromium baselines `tests/visual-baselines/darwin/chromium/desktop-library.png`, `desktop-writing.png`, and `phone-navigation.png` were inspected. `[verified: image]` They support the labeled sidebar, neutral-paper composition, page-title hierarchy, and mobile drawer reference. They were not regenerated during this audit. Source and stored images do not establish current runtime behavior on all viewports or input methods.

No complete dark-theme contract was found in the inspected Fable appearance source. Do not describe Primer's or Wick's dark theme as reproduced from Fable. Current Fable navigation uses visual active classes without `aria-current`, and its navigation drawer does not use the modal focus-management contract found in PagePreview. Those omissions are not reusable requirements.

## Findings and deliberate improvements

| Finding | User impact | Primer/Wick decision | Priority |
| --- | --- | --- | --- |
| Tally's plain rail controls have no explicit focus treatment while global CSS removes outlines and makes `:focus-visible` transparent (`index.css:278–285`). | Keyboard location can be invisible in ordinary appearance. | Require a solid visible focus role on plain and selected navigation. Do not copy the omission. | Fix in the adopting implementation |
| Fable's active navigation lacks current-location semantics. | Assistive technology cannot rely on the visual active class. | Require a named landmark and `aria-current` for the selected destination. | Fix in the adopting implementation |
| Fable's overlay navigation is not the same managed modal as PagePreview. | Focus can remain behind the visible drawer. | Require modal focus entry, containment, dismissal, and return for a blocking drawer. | Fix in the adopting implementation |
| Both references use compact controls in places. | Literal copying could recreate Wick's rejected density. | Adopt 44px navigation targets, 14px labels, and comfortable content spacing as a deliberate extension. | Required for Wick |
| Two distinct navigation variants serve different products. | A universal icon-only or full-tree rule would harm discovery or consume unnecessary space. | Document both variants. Wick uses labeled navigation; Tally/Fable keep their own implementations. | Required for the shared pattern |
| Historical screenshots and design documents contain outdated or aspirational details. | Copying them as facts can reintroduce removed behavior. | Keep evidence dates, revisions, and source/runtime distinctions in every review. | Required documentation practice |

Wick's current user direction authorizes a left navigation area while retaining the earlier approved breathing room. The resulting comfortable recipe is 240px wide (220px narrow), with 44px targets, 20px icons, 14px labels, 12px inset, 4px item gaps, and 24px group gaps. These are **intentional Primer decisions**, not measurements attributed to either reference app.

## Verification handoff

This audit establishes source-backed design inputs. Primer token/contrast checks verify declared foundation pairs; application interaction checks must verify the finished consuming UI. Capture the adopted Wick shell at wide and narrow sizes in both appearances, test keyboard selection and picker/dialog return, and check every destination remains available. Native lifecycle tests do not prove native menu/dialog visual quality. Record unavailable native inspection permissions explicitly.

Use the [desktop handbook checklist](desktop-patterns.md#review-checklist) for the implementation review and the [Tally](tally.md) and [Fable](fable.md) references for future selective adoption.
