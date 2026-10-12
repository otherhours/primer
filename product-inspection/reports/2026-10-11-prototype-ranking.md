# Prototype evaluation and ranking

_Reviewed October 11, 2026 · 27 registered studies · focused usability and visual-design inspection_

## Recommendation

**Best overall: original Day traces. Best compact current implementation: Sunsama Day traces. Best product personality: Slow productivity.** The original board makes backlog, dated work, and retained history understandable in one view; the current Today view is quieter. The concept is the best expression of Tally’s own purpose, but its illustrative actions make it a weaker working prototype.

Build toward the concept’s small active set, Pull System’s limit on starting work, and Day traces’ retained day record. Quiet Cockpit is the most promising Today-layout experiment. Avoid combining every dashboard into the main screen.

## How scores work

These are subjective design-review scores, not measured usability results or production-readiness scores. Each dimension is 0–10: purpose fit 30%, clarity of the next decision 30%, visual craft 20%, and interaction testability 20%. Testability combines sampled runtime behavior with source depth; an untested flow is not treated as verified. Overall = 0.3 × fit + 0.3 × clarity + 0.2 × craft + 0.2 × testability. Small differences are effectively ties; equal scores are ordered by the reviewer’s preference for the core planning job.

8–10: strong candidate; 6–7.9: useful experiment needing refinement; below 6: weak current demonstration. A lower score is not an instruction to delete or archive it. All 24 product registrations are ranked, including the separate Sunsama reference implementation. The three brand/type references receive their own purpose-specific ratings below.

## Evidence basis

[verified: runtime] Viewed every registration directly at 1440 × 1000, outside Fractal/custom-library chrome. Captured six representative narrow views at 390 × 844. Source and interaction scope are recorded in [GARAGE.md](../GARAGE.md). Screenshots live in [the evidence directory](../evidence/2026-10-11/). The working tree already had prototype edits; these ratings describe the current files, and the review did not alter them.

[verified: automated] Seven existing inventory/rendering/state tests passed. This is not proof of accessibility or ease of use. No user study, analytics, external design file, or exhaustive production audit was available. Station findings use “visibility of system status,” “match between system and real world,” and “aesthetic and minimalist design” as judgment lenses.

## Ranked product directions

| Rank | Prototype | Overall /10 | Fit | Clarity | Craft | Testability | Judgment and next step |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | [Day traces · Original](../../prototypes/commitments/original.html) | **8.6** | 9 | 9 | 8 | 8 | Best board-level explanation of changing a plan: backlog, destination days, and retained records are visible together. The persistent study header and summary add chrome. **Next:** Keep the integrated board; reduce study-only chrome. [Screenshot](../evidence/2026-10-11/original-traces.png). |
| 2 | [Day traces · Sunsama](../../prototypes/commitments/index.html) | **8.6** | 9 | 9 | 8 | 8 | Best compact Today history treatment. Dashed moved-work records preserve context without competing with active tasks. The board still gives substantial space to an illustrative calendar. **Next:** Combine its compact Today view with the original board’s integrated backlog. [Screenshot](../evidence/2026-10-11/history-traces.png). |
| 3 | [Inline history · Original](../../prototypes/commitments/original.html) | **8.3** | 9 | 8 | 8 | 8 | Clear commitment metadata, visible Move actions, and a restrained Primer-based presentation. Slightly more explanatory text than needed in everyday use. **Next:** Keep direct Move actions; shorten repeated commitment labels. [Screenshot](../evidence/2026-10-11/original-inline.png). |
| 4 | [Inline history · Sunsama](../../prototypes/commitments/index.html) | **8.3** | 9 | 8 | 8 | 8 | Small, useful history cue on the task; moved work is separated. Strong default if per-task continuity matters more than a spatial trace. **Next:** Keep one concise cue; put full event history behind it. [Screenshot](../evidence/2026-10-11/history-inline.png). |
| 5 | [Slow productivity](../../prototypes/concept/index.html) | **8.0** | 10 | 8 | 9 | 4 | Strongest product personality and clearest fewer/better-work point of view. Today, natural pace, craft, and focus cohere. Several capture/holding actions only show feedback rather than changing data. **Next:** Build real selection/capture on this direction before judging its usefulness. [Screenshot](../evidence/2026-10-11/concept.png). |
| 6 | [Pull System](../../prototypes/workbench/workbench-sunsama.html) | **7.9** | 9 | 8 | 7 | 7 | A concrete limit on active work gives the interface a useful decision rule. Pulling work changes state. Board-day layout and a global WIP check need a clearer explanation. **Next:** Explain whether the limit applies across all days; test the limit and recovery. [Screenshot](../evidence/2026-10-11/pull.png). |
| 7 | [Daily Playlist](../../prototypes/workbench/workbench-sunsama.html) | **7.7** | 9 | 8 | 7 | 6 | Sequence rather than deadline is a good daily-work model; ordering works. The large checklist cards and seeded elapsed timer weaken the simple playlist metaphor. **Next:** Make one current task dominant and collapse the remainder. [Screenshot](../evidence/2026-10-11/playlist.png). |
| 8 | [Triage Desk](../../prototypes/workbench/workbench-sunsama.html) | **7.6** | 8 | 8 | 7 | 7 | Accept/snooze/decline is a meaningful decision surface. Acceptance was verified to enter backlog without activating work. Recovery and snooze scheduling remain shallow. **Next:** Add visible deferred/declined views and reversal. [Screenshot](../evidence/2026-10-11/triage.png). |
| 9 | [Quiet Cockpit](../../prototypes/day-cockpit-v2.html) | **7.4** | 9 | 7 | 7 | 6 | Best Today-layout direction for the slow-productivity goal: selected work, safe-to-leave work, protected sessions, and reflection. Selection is automatic; dense cards dilute the promise. **Next:** Let people choose the active set and collapse subtasks. [Screenshot](../evidence/2026-10-11/day-cockpit-v2.png). |
| 10 | [Task-led Board](../../prototypes/task-led-board.html) | **7.4** | 8 | 8 | 6 | 7 | Clear tasks-first priority and compact schedule rail. The broad cards spend too much width on expanded descriptions and checklists; appointments are not interleaved chronologically. **Next:** Compress task detail and sort the combined schedule. [Screenshot](../evidence/2026-10-11/task-led-board.png). |
| 11 | [Blocker Map](../../prototypes/workbench/workbench-sunsama.html) | **7.2** | 8 | 8 | 7 | 5 | Shows an actionable reason work cannot move and an explicit Resolve control. Resolution changes the selected task, but the dependent task remains listed as blocked. It is a blocker list rather than a map. **Next:** Model dependency propagation or explain separate manual resolution. [Screenshot](../evidence/2026-10-11/dependencies.png). |
| 12 | [Sunsama UI reference](../../prototypes/commitments/sunsama.html) | **7.2** | 6 | 8 | 8 | 7 | Convincing reference anatomy and substantial task interactions. Useful as a baseline, but copying a productivity tool does not itself establish a distinct Tally direction. **Next:** Retain as reference; borrow only patterns that serve Tally’s job. [Screenshot](../evidence/2026-10-11/reference.png). |
| 13 | [Quiet Split](../../prototypes/split-focus-v2.html) | **7.1** | 8 | 7 | 7 | 6 | Selected work is more useful than an undifferentiated list. The chosen set is algorithmic and the full timeline still competes with it. **Next:** Make choosing explicit and reduce calendar dominance. [Screenshot](../evidence/2026-10-11/split-focus-v2.png). |
| 14 | [Daily ledger · Sunsama](../../prototypes/commitments/index.html) | **7.0** | 7 | 7 | 7 | 7 | The most complete day-accounting model, with outcomes retained. Duplicates active tasks in a second list and encourages reviewing counts rather than choosing the next action. **Next:** Use as an optional day-review surface. [Screenshot](../evidence/2026-10-11/history-ledger.png). |
| 15 | [Flow Lanes](../../prototypes/flow-lanes.html) | **6.8** | 8 | 6 | 7 | 6 | Now/Next/Later makes progression legible and offers non-drag move buttons. Later combines blocked, finished, and deliberately deferred work, which are different meanings. **Next:** Separate completion from deferral and blocker status. [Screenshot](../evidence/2026-10-11/flow-lanes.png). |
| 16 | [Project Console](../../prototypes/workbench/workbench-sunsama.html) | **6.8** | 7 | 7 | 7 | 6 | Connects daily tasks to project commitments in a tidy secondary panel. Health labels and progress bars imply a richer project model than the demo demonstrates. **Next:** Define what progress/health mean; keep the console secondary. [Screenshot](../evidence/2026-10-11/portfolio.png). |
| 17 | [Daily ledger · Original](../../prototypes/commitments/original.html) | **6.8** | 7 | 7 | 7 | 6 | Clear labels and a coherent shared visual language. The extra summary, task list, and full ledger make the duplication more prominent. **Next:** Keep the ledger for review rather than the default Today view. [Screenshot](../evidence/2026-10-11/original-ledger.png). |
| 18 | [Agenda OS](../../prototypes/workbench/workbench-sunsama.html) | **6.7** | 7 | 6 | 7 | 7 | Sorting exceptions is concrete and works, but moving blocked work to the top conflates needing a decision with being ready to do. It retains a dense calendar/list dashboard. **Next:** Separate an exception queue from the executable work order. [Screenshot](../evidence/2026-10-11/agenda.png). |
| 19 | [Time Horizons](../../prototypes/workbench/workbench-sunsama.html) | **6.5** | 7 | 6 | 7 | 6 | Now/Next/Later is useful backlog organization; horizon changes preserve deadlines. Today still looks like the baseline and the horizon model is hidden in the side panel. **Next:** Make the difference between horizon and scheduled day explicit. [Screenshot](../evidence/2026-10-11/horizons.png). |
| 20 | [Day Cockpit](../../prototypes/day-cockpit.html) | **6.4** | 7 | 7 | 6 | 5 | Readable task/schedule composition, but the summary mainly restates counts and the schedule/notes compete with tasks. Quiet Cockpit has a stronger decision model. **Next:** Prefer the quieter successor and reduce redundant metrics. [Screenshot](../evidence/2026-10-11/day-cockpit.png). |
| 21 | [Split Focus](../../prototypes/split-focus.html) | **6.3** | 6 | 7 | 6 | 6 | An understandable side-by-side layout; neither side establishes priority. Retains the full timeline’s overlap problem and the large expanded task cards. **Next:** Use Quiet Split’s chosen-work model or the compact rail instead. [Screenshot](../evidence/2026-10-11/split-focus.png). |
| 22 | [Agenda Ribbon](../../prototypes/agenda-ribbon.html) | **6.1** | 7 | 6 | 6 | 5 | Compact session strip is useful at a glance. Equal-width tiles conceal actual duration and gap structure, fixed appointments are omitted, and the large reflection panel distracts from the task list. **Next:** Use the ribbon as a secondary summary with honest scope. [Screenshot](../evidence/2026-10-11/agenda-ribbon.png). |
| 23 | [Wider Board](../../prototypes/current-board-wide.html) | **6.0** | 6 | 6 | 6 | 6 | More width produces a larger timeline but no stronger work-selection model. Timeline dominates while the task column still requires long scrolling. **Next:** Borrow space only where the task job benefits; prefer Task-led Board. [Screenshot](../evidence/2026-10-11/current-board-wide.png). |
| 24 | [Commitment Radar](../../prototypes/workbench/workbench-sunsama.html) | **5.7** | 7 | 6 | 6 | 3 | Useful intention to expose consequential decisions, but its banner count differs from the visible signal list and quieting signals only displays a success toast. **Next:** Make filtering/counts/quieting share real state before further polish. [Screenshot](../evidence/2026-10-11/radar.png). |

## Visual references

These ratings assess how well each reference supports comparison and reuse, not task-flow quality.

| Reference rank | Study | Rating /10 | Evaluation |
| ---: | --- | ---: | --- |
| 1 | Shared brand assets | 8.5 | [verified: runtime] Most useful reference: names, roles, full-size marks, one-color and small-size treatments, and links to vector masters. Shared character is apparent. The evergreen/apricot palette differs from the current brown/sand foundation contract; reconcile that decision before treating it as a canonical guide. |
| 2 | Logo studies | 7.5 | [verified: runtime] Coherent, recognizable shapes and a useful range of subjects. Large presentation imagery is better for choosing a direction than judging real small-size usage. Add application-scale and monochrome comparisons. |
| 3 | Type specimen | 7.0 | [verified: runtime] Honest scope, legible hierarchy, and a working light/dark toggle. Limited stress cases: does not demonstrate long labels, dense tables, form/error content, or smaller viewports comprehensively. Expand specimen content before using it as a typography QA reference. |

## Focused inspection sheet

| Station | Light | Score | Basis |
| --- | --- | ---: | --- |
| 5 · Usability | Yellow | 6/10 | Shared task mechanics work in sampled flows; several defining decisions are automatic or illustrative, and feedback can overclaim a state change. |
| 6 · Visual design | Yellow | 7/10 | Strong concept voice and readable history alternatives; workbench/layout variants repeat dense cards, compete with calendars, and have unresolved scope/brand differences. |

No ten-station overall is calculated. These two collection-level station scores are separate from the comparative ratings above.

## Station 5: usability findings

- [verified: runtime + source] Current history: moved the onboarding task from Oct 10 to Oct 11, observed a retained trace, reloaded, then checked the same move in inline and ledger alternatives. The shared history mechanism is a convincing test of “plans change, history stays.”
- [verified: runtime] Triage acceptance adds the item to backlog without making it active; pulling from backlog changes its planned day; horizon changes report that the deadline is unchanged; playlist reordering changes the first task; Agenda sorting moves exception work to the top. These are working demonstrations, not only static variants.
- [verified: runtime + source] Radar quieting reports success but leaves signals visible; source only invokes a toast. This violates visibility of system status. Its seeded banner shows 3 attention items while the signal panel lists 5; the distinction is not explained.
- [verified: source] Quiet Split/Quiet Cockpit choose an active-first, nonblocked set of up to three automatically; no dedicated choose/unchoose control tests the central “choose a few things” proposition.
- [verified: runtime + source] Resolving the naming blocker removes it from that task, but the audit remains blocked by the resolved task. The demo does not propagate dependency resolution.
- [verified: source] The concept’s add dialog and holding-tank pull actions report capture/choice without creating or moving task data. Focus enter/leave and navigation were checked live; full task capture was not verified.
- [verified: runtime + source] Flow Lanes treats completion, blockage, and intentional deferral as Later. The mismatch between category and work status reduces clarity.

## Station 6: visual-design findings

- [verified: runtime] The concept has the strongest connected visual and editorial voice: limited active work, generous spacing, a clear task outcome, and a distinct focus screen. Its serif/evergreen/apricot treatment is an exploratory deviation from Primer’s current Outfit/brown/sand contract, not a replacement foundation spec.
- [verified: runtime] Original history has more visible Move affordances and an integrated backlog in the board. Current history has more compact Today cards and subtle separation of historical records. Both have useful traits; they are not interchangeable just because they share behavior.
- [verified: runtime] Later Today layouts retain broad, expanded subtask cards; choosing a quiet heading does not make their composition quiet. Task-led Board uses tasks-first width sensibly but still overexpands the cards.
- [verified: runtime] Full calendar views overlap a working session with the seeded product-demo appointment at the same horizontal position. Compact schedule lists append appointments after working sessions instead of showing one chronological order. Agenda Ribbon summarizes working sessions only and does not represent elapsed time proportionally.
- [verified: runtime] At 390px, sampled layouts stack, and the original history navigation reflows. Pull retains horizontal board scrolling. The workbench integration rail uses scarce width; mobile feature access and all dialogs were not exhaustively checked.

## Family winners

| Family | Winner | Why |
| --- | --- | --- |
| Commitment history | Day traces | Retains a day record without a full duplicate accounting list. Original wins board explanation; current wins compact Today presentation. |
| Daily workbench | Pull System | Gives “start less” an actual decision rule. Daily Playlist is the next strongest metaphor. |
| Today layouts | Quiet Cockpit | Combines a small active set with protected sessions and a place to set work down; must make selection real. |
| Product voice | Slow productivity | Strongest expression of a distinct, less punitive planning tool. |
| Brand/type references | Shared brand assets | Best comparison and reuse information. |

## Next move

[Prioritized work order](../work-orders/2026-10-11-prototype-review.md). Recheck after behavior/density refinements, then test the leading combination with people rather than refining all 24 directions equally.
