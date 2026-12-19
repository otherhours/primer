# Web usage

Use Primer on a plain HTML page with three stylesheets and a local font. The example below lets you rename a saved expenses view in the browser. It uses a native form and a few lines of application code. Changes last until you reload the page.

## Use the foundations

Extract the [design kit](agent-kit.md). Copy `tokens.css`, `styles/`, `assets/fonts/` and `LICENSE.txt` from `primer-design/` into a new directory. Keep `GEIST-LICENSE.txt` beside `Geist-Variable.woff2`. Save this page as `index.html` beside `tokens.css` and open it in a browser.

```html
<!doctype html>
<html lang="en" data-primer-theme="system">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Saved views</title>
    <link rel="stylesheet" href="./tokens.css">
    <link rel="stylesheet" href="./styles/type.css">
    <link rel="stylesheet" href="./styles/controls.css">
  </head>
  <body class="primer">
    <main class="primer-main">
      <form class="primer-group">
        <h1 id="view-title">Project expenses</h1>
        <div class="primer-field">
          <label for="view-name">View name (required)</label>
          <input class="primer-input" id="view-name" name="name"
                 value="Project expenses" required pattern=".*\S.*"
                 title="Enter a name with at least one non-space character.">
        </div>
        <div class="primer-toolbar">
          <button class="primer-button" type="submit">Save name</button>
          <span class="primer-subdued" role="status"></span>
        </div>
      </form>
    </main>
    <script>
      const form = document.querySelector('form')
      const feedback = form.querySelector('[role="status"]')
      form.addEventListener('input', () => {
        feedback.textContent = ''
      })
      form.addEventListener('submit', event => {
        event.preventDefault()
        const name = document.querySelector('#view-name').value.trim()
        document.querySelector('#view-title').textContent = name
        feedback.textContent = 'Renamed to ' + name
      })
    </script>
  </body>
</html>
```

Enter **Travel expenses** and press Enter. The heading changes, the status announces the new name and focus stays in the field. Try submitting a blank name to check native validation. In a connected application, wait for the save to succeed before announcing the change. The [enterprise guide](enterprise.md) covers permissions and conflicting edits.

## Add a screen

Copy a [workspace](workspace-recipe.md), [inbox](inbox-recipe.md) or [reading page](reading-recipe.md) from `screens/` in the kit. Keep the classes that supply the buttons, fields, rows, navigation, folio and reading column. Adjust file paths when moving HTML. In a Primer checkout, the same examples live in `examples/screens/` and the generated token sheet is `dist/tokens.css`.

For the kit’s navigation drawer, include this script in the document head. It looks up the toggle, backdrop and navigation once, so defer execution until the markup is ready.

```html
<script defer src="./styles/controls.js"></script>
```

Omit it if the application already manages the drawer. For a modal editor, popover or command menu, follow the [Web Components guide](web-components.md). You can keep the same native form inside a dialog.

## Appearance and roles

Set `data-primer-theme` on the document root to `system`, `light` or `dark`. The token sheet defaults to dark when the attribute is absent. Start with system to follow the device. The `primer` class on the application supplies [Geist type](type.md), focus styles and reduced motion rules.

Orange is the default accent. To choose brown, violet, green, amber, blue, pitch or sage, set `data-primer-accent` on the same element. Use `color.accent.base` for text and icons. For a filled action, pair `color.accent.fill` with `color.accent.on-fill`. Reserve red for critical meaning.

Use `color.shell.*` for the outer workspace and `color.background.*` for the inner canvas and document. A field boundary uses `color.border.base`. A decorative divider can use `color.border.subdued`. The [Fable source decisions](fable-foundations.md) explain the contrast adjustments.

For an application-specific panel, use the public variables from the [token explorer](/tokens/explorer/). Keep the kit’s own spacing and colors on existing controls.

```css
.application-panel {
  background: var(--primer-color-background-base);
  color: var(--primer-color-text-base);
  padding: var(--primer-space-base);
  border-radius: var(--primer-shell-radius-panel);
}
```

## Integrate with an existing app

The kit assumes a whole page. Its token sheet sets the root color scheme and `styles/controls.css` resets the body margin. On a shared page, use the scoped foundation from [Web Components](web-components.md) or [React](react.md). Load one foundation per document. Existing bundler projects can keep their package imports. New applications can serve a local copy or use the hosted static files without a Primer checkout.

Use the web layout at any browser width. [Desktop foundations](desktop.md) cover the native desktop profile. Follow [component guidance](component-guidance.md) for keyboard and touch behavior and [icon motion](icon-motion.md) for activation and reduced motion.
