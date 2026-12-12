# Web Components

The Web Component pilot lets you use the same Dialog, Popover and flat Dropdown Menu in HTML, Astro or React 19. Primer adds behavior to the buttons, forms and panels you write. The three custom elements use the browser's light DOM. They share Primer's styles, have no runtime dependencies and work without Tailwind.

[Try vanilla HTML](/web-preview/) · [Try the same controls in React 19](/web-react/) · [Browse registry metadata](/r/web/registry.json)

[Web Component tradeoffs](web-component-tradeoffs.md) explains when to use each approach, what Primer handles and how to recover from a failed save.

## Start with a static page

Download the [Web Component starter](/examples/primer-web.zip) and extract it. From the extracted `primer-web` directory, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/web-preview/`. Serve modules over HTTP. Opening a local file can block imports.

Copy the starter's `web/` directory into your application. Keep both license notices. For a dialog, a complete page can be as small as this.

```html
<!doctype html>
<html lang="en" data-primer-theme="system">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Saved views</title>
    <link rel="stylesheet" href="./web/foundation.css">
    <script type="module" src="./web/dialog.js"></script>
  </head>
  <body class="primer">
    <primer-dialog>
      <button type="button" class="primer-button">View changes</button>
      <dialog aria-labelledby="changes">
        <h2 id="changes">View changes</h2>
        <p>Two filters were added to this view.</p>
        <button type="button" class="primer-button" data-primer-close>Done</button>
      </dialog>
    </primer-dialog>
  </body>
</html>
```

## Install individual controls with shadcn

For a project with a configured UI alias, add this entry to the registries in `components.json`. Keep any existing `@primer` configuration.

```json
{
  "registries": {
    "@primer-web": "https://otherhours.gitlab.io/primer/r/web/{name}.json"
  }
}
```

```sh
npx shadcn@4.21.1 list @primer-web
npx shadcn@4.21.1 add @primer-web/dialog
npx shadcn@4.21.1 add @primer-web/popover @primer-web/dropdown-menu
```

Look under `primer-web/` inside your UI directory. Adjust the example paths accordingly. Each item brings the stylesheet, Geist and license notices. The two nonmodal panels also share `floating.js`. Import each installed module once in the browser. If you only installed Dialog, keep the first two imports.

```js
import './components/ui/primer-web/foundation.css'
import './components/ui/primer-web/dialog.js'
import './components/ui/primer-web/popover.js'
import './components/ui/primer-web/dropdown-menu.js'
```

Use the stylesheet import above with a bundler. In plain HTML, use a stylesheet link. If the page already loads the React registry's `foundation.css`, load just `primer-web/elements.css` after it to avoid repeating the theme. Keep `data-primer-theme="system"`, `"light"` or `"dark"` on the themed root and `class="primer"` on the application. A scoped wrapper works because the panels remain descendants of their host even in the browser's top layer.

## Compose controls

For ordinary controls, use a native [button](/components/button/#native-html-example), [text input](/components/input/#native-html-example) or [select](/components/select/#native-html-example). They share the foundation and need no custom element registration.

Each wrapper takes one direct trigger button followed by one named panel. Give buttons an explicit type. Keep visible labels and use unique IDs for `aria-labelledby`. The element registers on import. The application owns text, data, validation, handlers and persistence.

| Element | Panel and behavior |
| --- | --- |
| `primer-dialog` | Use a native `dialog`. Opening makes the background inert. Use `autofocus` for the initial control. Tab and Shift+Tab cycle through the controls. Escape, a backdrop click or a button with `data-primer-close` requests cancellation. |
| `primer-popover` | Use a named `div popover`. Opening moves focus into the panel. Tab can leave it. Escape or a `data-primer-close` button returns focus. Clicking elsewhere dismisses it without redirecting the next action. |
| `primer-dropdown-menu` | Use a named `div popover` with direct button children. Enter, Space or Down opens at the first enabled action, Up at the last. Use arrows, Home, End or type a label. Enter and Space invoke the native click. Escape returns focus and Tab exits. |

```html
<primer-popover>
  <button type="button" class="primer-button primer-button-outline">Details</button>
  <div popover aria-label="View details">
    <p>Includes the last 30 days.</p>
    <button type="button" class="primer-button" data-primer-close>Done</button>
  </div>
</primer-popover>

<primer-dropdown-menu>
  <button type="button" class="primer-button primer-button-outline">Actions</button>
  <div popover aria-label="View actions">
    <button type="button" id="pin">Pin view</button>
    <button type="button" disabled>Share</button>
  </div>
</primer-dropdown-menu>
```

Handle each command with its normal button click listener. Use native `disabled` on unavailable commands. Keep fields and persistent settings in a popover. Use simple text labels and natural tab order. Flat menus are supported. Submenus and composite widgets inside a menu item are outside this pilot.

For a dialog, use the native `cancel` event and `preventDefault()` to guard unsaved changes. A form with `method="dialog"` closes after successful native validation. For asynchronous saves, prevent form submission and call `dialog.close()` after saving. If the trigger goes away, the host should focus a surviving item. Keep a visible cancel action.

## Frameworks and browser support

**Astro and static sites.** Keep the HTML in the page and register the element from a browser script. No React hydration is required. In an Astro component, use a processed script with local imports, or serve the files under `public/` and use module URLs relative to the deployed base path.

**React 19.** Render the custom tags in JSX with `className` on their native children and `popover="auto"` on the panel. Handle actions via `onClick` and forms via `onSubmit`. Register the modules on the client after hydration in an SSR application. See the [typed example](https://gitlab.com/otherhours/primer/-/blob/main/examples/web-react/main.tsx) for JSX declarations and state updates. Keep the [React components](react.md) when you need Radix trigger composition, controlled state or existing portal behavior.

**Embedded browsers.** Use a modern browser with custom elements, ES modules, modal dialogs and the native [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). Check for `showModal` on `HTMLDialogElement.prototype` and `showPopover` on `HTMLElement.prototype` before adopting these controls in a WebView. Retain working inline controls on unsupported hosts. For offline apps, serve local files and verify the target WebView's keyboard behavior.

## Upgrade safely

Keep one version of each custom element per document. A second import will leave the first registration in place. Compare the [Web manifest](/r/web/manifest.json) separately from the React manifest. For a frozen release, use `https://otherhours.gitlab.io/primer/r/web/<revision>/{name}.json` so dependencies resolve at the same revision. A development build can be replaced. Commit local copies, review changes on a branch and restore the previous files and configuration together to roll back.
