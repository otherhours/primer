# Getting started

Try the same dialog in React and plain HTML before you install anything. Primer handles keyboard focus. Your app decides where to save the name.

## Rename a saved view

1. Open [Dialog in React](/components/dialog/). Choose **Rename view**, replace **Project expenses** with **Travel expenses** and select **Save name**. The new name appears above the button.
2. Open the dialog again, change the name and press Escape. The last saved name stays visible and focus returns to **Rename view**.
3. Repeat in [Dialog as a Web Component](/components/dialog/?implementation=web). Open **HTML usage** to see the native form that handles the edit.

Both demos keep changes in memory. Refresh to start over.

## Bring it into your app

**React 19.** For editable TypeScript components, [configure `@primer`](react.md). Install the three controls below, then copy the code under **Example** on the Dialog page.

```sh
npx shadcn@latest add @primer/dialog @primer/button @primer/input
```

**HTML or Astro.** Keep your own buttons and fields. [Configure `@primer-web`](web-components.md) and install the dialog, or [download the static starter](/examples/primer-web.zip) to skip the CLI.

```sh
npx shadcn@latest add @primer-web/dialog
```

**Design kit.** For a local HTML and CSS starting point, [extract the kit](agent-kit.md). Copy `screens/workspace.html` beside the original and change both **Board** labels to **Travel expenses**. Open the copy at phone width and check the label under **Menu**. The kit supplies the layout. Your app adds the rename action.

## Go further

[Browse the registry](/registry/) or try a [workspace with editable records](/components/workspace/). Ready to share your own components? [Publish a registry](registry.md) and [plan a rollout across teams](enterprise.md).
