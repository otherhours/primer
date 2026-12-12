# Getting started

Rename a saved view, then bring that same interaction into your app. Primer handles the dialog and keyboard focus. Your app decides how to save the name.

## Rename a saved view

1. Open [Dialog in React](/components/dialog/). Choose **Rename view**, replace **Project expenses** with **Travel expenses** and select **Save name**.
2. Open the dialog again, change the name and press Escape. Check that the saved name stays visible and focus returns to **Rename view**.
3. Choose [Web Component](/components/dialog/?implementation=web) under **Implementation type**. Repeat the edit, then open **Usage** to inspect the native form. The **Implementation** tab shows the code that runs the dialog.

Both demos keep changes in memory. Refresh to start over. To try an error, [submit a duplicate name](web-component-tradeoffs.md#forms).

## Bring it into your app

### New React project

[Download the dialog starter](/examples/primer-dialog-vite.zip), extract it, and open the folder containing `package.json`. With Node 24 and npm, run the following commands.

```sh
npm install
npx shadcn@4.21.1 add @primer/dialog @primer/button @primer/input
npm run dev
```

Open the address printed by Vite. Rename the view and inspect `src/main.tsx`. The starter includes the registry configuration, CSS import and example. The CLI adds the three controls and their dependencies.

### Existing React project

[Configure the React registry](react.md#add-to-an-existing-application) and import the foundation once. Open [Dialog → Usage](/components/dialog/?implementation=react#example). Use the full example command and copy the example into your app. If you already have a button and an input, install just the dialog and use your controls instead.

### HTML or Astro

[Download the static starter](/examples/primer-web.zip) and [serve it locally](web-components.md#start-with-a-static-page). To keep your own markup, [configure the Web registry](web-components.md#install-individual-controls-with-shadcn) and install just the dialog.

```sh
npx shadcn@4.21.1 add @primer-web/dialog
```

Copy [the HTML example](/components/dialog/?implementation=web#example) and adjust module paths to your UI folder. The [Web Component pilot](web-component-tradeoffs.md) covers dialogs, popovers and flat menus.

### Plain HTML and CSS

[Load the stylesheets](web.md#use-the-foundations) from the [portable design kit](agent-kit.md). Try a native [button](/components/button/#native-html-example), [text input](/components/input/#native-html-example) or [select](/components/select/#native-html-example). These controls use the browser’s built-in behavior and need no registry setup.

## Go further

[Browse components](/components/), [build a registry](registry.md) or [handle an edit conflict](/patterns/#concurrent-edits). For a full data-management example, [start the React workspace](react.md#start-a-vite-app).
