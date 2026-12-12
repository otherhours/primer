# Component guidance

A saved **Project expenses** view might have a category filter, a total, a list of commands and a form to rename the view. Each can open a panel. The right control depends on what the person expects to happen next.

## Choose the interaction

| Task | Control | What to preserve |
| --- | --- | --- |
| Choose **Travel** as the active filter | [Select](/components/select/) | Keep the chosen value visible and preserve native selection keys. |
| Check the total without leaving the table | [Popover](/components/popover/) | Let focus leave the panel and allow another click to dismiss it. |
| Pick **Rename view** or **Archive view** | [Dropdown menu](/components/dropdown-menu/) | Give each command a verb. Skip disabled items during keyboard navigation. |
| Change and save the view name | [Dialog](/components/dialog/) with an [input](/components/input/) | Move focus into the named editor and keep it there until the edit ends. |
| Find a command by typing | [Command palette](/components/command-palette/) | Provide a visible trigger alongside any shortcut. |
| Compare dates and amounts | [Data table](/components/data-table/) | Keep headers associated with cells and expose the active sort direction. |

Open the [workspace](/components/workspace/) to try these controls together. Use [interaction examples](/patterns/interactions/) to inspect individual behaviors.

## Interaction details

### Navigation and actions

Use links for destinations and [buttons](/components/button/) for actions. Mark the current destination with `aria-current`. Give each icon button a name that identifies its target, such as **Actions for Central Station**. Hide decorative glyphs from assistive technology.

For a card or list row, keep the title link and secondary actions as separate controls. A row with a menu inside its link creates competing actions. Keep the menu reachable without hover. For a folio header, group the title, context and actions, then let the actions wrap on narrow screens.

### Fields and feedback

Give each field a visible label. Put constraints near the field before entry and associate supporting text with `aria-describedby`. If a name is already in use, keep the entered name, set `aria-invalid="true"` and associate a specific message such as **A view named Project expenses already exists. Choose another name.** Move focus to the first invalid field after submission and clear the error when corrected.

Announce a pending save and guard against duplicate submissions. Keep the editor open if saving fails. After success, dismiss it and announce the change without moving focus to the status message. The application checks permissions, validates the name and persists the change.

### Menus, popovers and dialogs

- A menu trigger exposes whether the menu is expanded. Arrow keys move between commands. Escape dismisses the menu and restores focus to its trigger. If a command opens a dialog, let that dialog take focus.
- A popover holds nonmodal details or controls. Escape returns focus to the trigger. Clicking another control should let the new action proceed.
- A modal dialog needs a visible title and a close or cancel action. Keep Tab and Shift+Tab inside it. Treat Escape as cancellation and guard unsaved changes. Restore focus to the opener or a useful surviving control. In the sample workspace, archiving the last matching row removes its menu button, so focus moves to **Search records**.

## Common review criteria

1. **Anatomy.** Start with native elements. Match each part to a background, text, border, focus or accent role in the [component specs](/specs/). A spec marked `guidance` describes expected behavior. An `outline` still needs design review before implementation.
2. **States.** Check rest, hover, visible focus, pressed or current, disabled, loading, invalid, empty and failure states where applicable. Confirm disabled controls cannot act.
3. **Keyboard and touch.** Follow the visible order with Tab. Test native activation, dismissal and focus return. Keep touch targets at least 44px and make secondary actions available on touch.
4. **Narrow screens.** Preserve labels, action order and reading order. Wrap controls or move navigation into a named drawer that manages focus. Check that a long label leaves the action reachable.

Choose a [delivery option](elements.md) for your application. Whether you copy a screen or install source, use the same [design review](design-review.md) on the result.
