# Web Component tradeoffs

A dialog can return focus to **Rename view**. Only the app knows which row should receive focus after **Delete view**. Use that distinction when deciding what belongs in Primer.

Start with native HTML and Primer CSS for buttons, fields and simple choices. Use the [Web Component pilot](web-components.md) when the same dialog, popover or flat menu needs to work in several hosts. Keep [React and Radix](react.md) for an editor that already controls its open state or depends on portals.

[Try recovering from a failed save](#forms) or [compare the two dialogs](#maintenance).

<table class="guide-ownership" aria-label="Web Component responsibilities">
  <thead>
    <tr><th scope="col">Decision</th><th scope="col">Primer owns</th><th scope="col">Your app owns</th></tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row"><a href="#accessibility">Accessibility</a></th>
      <td>Keyboard behavior and focus inside controls</td>
      <td>Names, task order and focus after data changes</td>
    </tr>
    <tr>
      <th scope="row"><a href="#styling">Styling</a></th>
      <td>Semantic roles and control styles</td>
      <td>Theme scope, layout and CSS conflicts</td>
    </tr>
    <tr>
      <th scope="row"><a href="#forms">Forms</a></th>
      <td>Support for native forms in dialogs</td>
      <td>Field rules, saving and error recovery</td>
    </tr>
    <tr>
      <th scope="row"><a href="#maintenance">Maintenance</a></th>
      <td>Shared specs, fixes and control tests</td>
      <td>Installed copies, app tests and upgrades</td>
    </tr>
  </tbody>
</table>

## Accessibility

**Keep the interaction in one place.** The React registry uses Radix primitives. The Web registry uses browser behavior plus a small amount of JavaScript in Primer. An app that adds a second focus trap or document-wide Escape handler risks closing two layers with one key.

**Try two layers.** Choose **Delete** beside Mileage. Focus starts on **Cancel**. Tab to **What changes?** and press Enter. The first Escape returns focus to **What changes?** inside the dialog. The second returns it to **Delete** beside Mileage.

<iframe data-guide-preview="focus" title="Close a nested popover and recover focus after deletion" src="../../web-preview/focus.html"></iframe>

Now confirm **Delete view** for Mileage, then Meals, then Travel. Watch focus move to the next row, the previous row and finally **Add view**. The app chooses those destinations because it knows which rows remain. **Reset** restores the sample data.

[Open the focus example separately](/web-preview/focus.html). Check the [dialog focus guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) with a keyboard and a screen reader in each supported host. Keep an inline route to the task in [older WebViews](web-components.md#frameworks-and-browser-support).

- **[Dialog](/components/dialog/?implementation=web).** The browser's `showModal()` makes the rest of the document inert. Primer focuses the trigger before opening and wraps Tab and Shift+Tab inside. Give the dialog a unique heading ID and reference it with `aria-labelledby`. Choose initial focus with `autofocus` and offer a visible Cancel button. For an irreversible action, start on the safer choice.
- **[Popover](/components/popover/?implementation=web).** The browser puts an auto popover above the page and dismisses it on an outside click. Primer connects the trigger to the panel, updates `aria-expanded` and returns focus on Escape. Supply a meaningful name. Clicking another control should leave focus on that control.
- **[Dropdown Menu](/components/dropdown-menu/?implementation=web).** Primer handles arrows, Home, End and typeahead. Name the panel and use one direct child button per command. Use native `disabled` to block activation. `aria-disabled` alone still allows clicks. Primer skips disabled items during arrow navigation, a difference from the [WAI-ARIA menu pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/). Put the reason a command is unavailable in reachable text. Use a popover for fields and settings.

## Styling

**Keep light DOM for the current controls.** Your button, label, field and panel remain in the page. Even in the browser's top layer the panel inherits theme values from its ancestors. The cost is that a broad application rule such as `button { … }` can also reach a Primer trigger.

**Try a conflicting rule.** Apply the legacy CSS to all buttons. **Details** now has the same uppercase label and rounded ends as **Pin**. Open **Details** and switch the section theme. The panel inherits the new theme, but the button rule still applies. Turn the checkbox off to restrict the rule to `.legacy button`.

<iframe data-guide-preview="scope" title="Compare a scoped theme with a broad button rule" src="../../web-preview/scope.html"></iframe>

[Open the styling example separately](/web-preview/scope.html). Inspect the winning selector before changing a token. A theme wrapper scopes inheritance but cannot block selectors.

Load `primer-web/foundation.css` once. If the React foundation is already present, add only `primer-web/elements.css` after it. In an existing app, start with a themed section.

```html wrap
<section
  class="primer"
  data-primer-theme="system"
  aria-label="Saved views"
>
  <primer-popover>
    <button type="button" class="primer-button">
      View details
    </button>
    <div popover="auto" aria-label="View details">
      <p>Shared with Finance</p>
      <button type="button" class="primer-button" data-primer-close>
        Done
      </button>
    </div>
  </primer-popover>
</section>
```

[Register the popover module](web-components.md#install-individual-controls-with-shadcn). Check the surface, text and focus ring in each theme. If you also use [React overlays](react.md), pass an element inside the themed section as the content’s `container` so the portal inherits the same theme. Keep it outside ancestors that clip or transform it.

**When would Shadow DOM help?** Consider it for a self-contained widget in hosts whose conflicting CSS you cannot change. Primer would need to ship styles inside the [shadow root](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM), inherit semantic custom properties from the host and document any [`::part()` hooks](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::part). The app could then theme those public hooks. That adds an API to maintain. The current controls assume light DOM for focus and ID lookup. Test labels, focus order and event handling across the boundary before adopting such a design.

## Forms

**Keep the field native.** Try renaming **Project expenses** to **Travel**. That name is already taken. Check where focus lands, then try **Travel expenses**. The example runs locally and resets on reload.

<iframe data-guide-preview title="Rename a saved view and recover from a duplicate name" src="../../web-preview/save-view.html"></iframe>

[Open the example on its own](/web-preview/save-view.html) or download the [Web starter](/examples/primer-web.zip) and inspect `web-preview/save-view.html`.

1. **The browser** validates the required input and its pattern. A named, enabled field contributes its value to `new FormData(form)`. An empty field fails before the submit handler runs.
2. **Primer** opens the dialog and routes the Cancel button through the native cancellation path. The app can guard unsaved edits with the `cancel` event.
3. **The app** prevents the default submission, trims the name and checks for a duplicate. On failure it keeps the draft, sets `aria-invalid`, connects the error with `aria-describedby` and focuses the field. On success it updates the saved name, closes and announces the result. Cancel restores the last saved value.

For a local choice, [`method="dialog"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) can close the dialog after validation without sending a request. For a network save, call `event.preventDefault()` **before the first await**. Have the service enforce permissions and uniqueness. Block duplicate saves, keep retry available on failure and ignore a late response if the user has switched records. Close only after confirmation. See [handling concurrent edits](enterprise.md#save-without-losing-an-edit) for the application workflow.

**When would Primer need a custom field?** Only if a native control cannot express the value. A future custom field would need [form association](https://html.spec.whatwg.org/multipage/custom-elements.html#custom-elements-face-example) and [`ElementInternals`](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals). Primer would own `setFormValue()`, `setValidity()`, disabled fieldsets, reset and state restoration. The app would still supply the name, label, business rules and persistence. Check that the field submits exactly once, disappears from the payload when disabled and restores its initial value on reset. A second named hidden input can duplicate the value.

## Maintenance

**Share the behavior spec. Add implementations only for a demonstrated need.** Each additional implementation adds a second place to fix keyboard bugs, review theme changes and test browser updates.

**Compare the same task.** Rename the view in each example. Reopen the dialog, edit the name and press Escape. Both should discard the draft and return focus to **Rename view**. Each keeps its own saved value until you reload.

<div class="guide-comparison">
  <figure>
    <figcaption><strong>React and Radix</strong></figcaption>
    <iframe data-guide-preview="react" loading="lazy" title="Rename a view using React and Radix" src="../../preview/?component=dialog"></iframe>
  </figure>
  <figure>
    <figcaption><strong>Web Component</strong></figcaption>
    <iframe data-guide-preview="web" loading="lazy" title="Rename a view using a Web Component" src="../../web-preview/?component=dialog"></iframe>
  </figure>
</div>

<table class="guide-ownership" aria-label="Dialog maintenance by implementation">
  <thead>
    <tr><th scope="col">Decision</th><th scope="col">React and Radix</th><th scope="col">Web Component</th></tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Install</th>
      <td><a href="../../registry/?item=dialog"><code>@primer/dialog</code></a> adds Radix Dialog and Primer foundations.</td>
      <td><a href="../../registry/?implementation=web&amp;item=dialog"><code>@primer-web/dialog</code></a> adds Primer foundations and no npm packages.</td>
    </tr>
    <tr>
      <th scope="row">Open and close</th>
      <td><a href="../../components/dialog/?implementation=react#source">Dialog source</a> uses a Radix portal. React can control <code>open</code>.</td>
      <td><a href="../../components/dialog/?implementation=web#source">Element source</a> calls <code>showModal()</code> on the app’s native dialog.</td>
    </tr>
    <tr>
      <th scope="row">Retest</th>
      <td>Check controlled state, portal placement and focus when upgrading Radix.</td>
      <td>Check registration, native cancellation and focus in each browser or embedded host.</td>
    </tr>
  </tbody>
</table>

**Before adding another implementation**, name a consumer the first cannot serve. A menu shared by Astro and React 19 may need only one Web implementation. Try it in [HTML](/web-preview/) and [React](/web-react/). A controlled React editor may still need Radix. Share the keyboard, focus and error checks, then run them against each implementation. Keep data fetching, permissions and routing in the app.

**When upgrading an app**, compare the [Web manifest](/r/web/manifest.json) and [React manifest](/r/manifest.json) independently. Registry installs copy source. Review local differences, keep one registration per tag per document and [pin a release](web-components.md#upgrade-safely) for repeatable installs. Test the installed files with real resets, touch, zoom and a narrow viewport in both themes. If a change fails, restore the previous source, configuration and lockfile together.
