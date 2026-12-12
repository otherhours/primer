# Build a registry

Finance calls an expense “Pending review”. Support calls the same expense “Open”. Give both apps a shared vocabulary and a Web Component that displays it. Each team can review the source, install a particular release and ship on its own schedule.

A [shadcn registry](https://ui.shadcn.com/docs/registry/getting-started) serves an index and one JSON file per item. You’ll host a registry for a fictional company, install `@acme/expense-status` in a plain HTML app and prepare a release for GitLab Pages. The app needs no React, Tailwind or build step.

[Download the registry example](/examples/acme-registry.zip) · [Inspect a sample update](/patterns/#organization-registries)

## Start the registry

Extract the download. The `registry/` folder contains two JavaScript modules, a license and a manifest. You can also [create the files yourself](#what-the-registry-publishes).

Use Node 24, npm and Python 3. In one terminal, open `registry/` and run these commands.

```sh
npx shadcn@4.21.1 build
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Leave the server running. Open `http://127.0.0.1:8000/r/registry.json` to see both items. Open `/r/expense-status.json` on the same server and look for `files[0].content`. The build embeds the JavaScript there. A static host can serve the whole registry.

## Connect a second project

In a second terminal, start beside `registry/`. Create an empty application named `expenses`.

```sh
mkdir -p expenses/src
cd expenses
npm init -y
npm pkg set type=module
touch src/index.css
printf '%s\n' '{"compilerOptions":{"paths":{"@/*":["./src/*"]}}}' > jsconfig.json
```

Save this as `expenses/components.json`. The CLI uses the alias in `jsconfig.json` to resolve `@/components/ui` to `src/components/ui`. The empty stylesheet satisfies the CLI’s project configuration. The element inherits its host’s typography and color.

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": false,
  "tailwind": {
    "config": "",
    "css": "src/index.css",
    "baseColor": "",
    "cssVariables": false
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils"
  },
  "registries": {
    "@acme": "http://127.0.0.1:8000/r/{name}.json"
  }
}
```

This app maps the [namespace](https://ui.shadcn.com/docs/registry/namespace) `@acme` to your server. The CLI replaces `{name}` with the requested item. For an existing app, merge the `@acme` entry into its `registries` and keep the app’s aliases and styling settings.

## Inspect and install the source

Use a registry you trust. Its items can add source files and npm dependencies. Run these commands from `expenses/` and check that the preview lists only the two modules and `LICENSE.txt` under `src/components/ui/acme/`.

```sh
npx shadcn@4.21.1 list @acme
npx shadcn@4.21.1 add @acme/expense-status --dry-run
```

Install the component once you’ve reviewed the destinations.

```sh
npx shadcn@4.21.1 add @acme/expense-status
```

The CLI also fetched `@acme/expense-labels`. Open `expense-status.js` in your editor. Its relative import already points at the installed copy of the labels.

## Try the component

Save this page as `expenses/src/index.html`. The initial text is available even before the module loads.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Expense review</title>
  </head>
  <body>
    <h1>Travel reimbursement</h1>
    <p>Status
      <acme-expense-status state="pending" aria-live="polite">
        Pending review
      </acme-expense-status>
    </p>
    <button type="button">Simulate approval</button>
    <script type="module">
      import './components/ui/acme/expense-status.js';
      const status = document.querySelector('acme-expense-status');
      document.querySelector('button').addEventListener('click', () => {
        status.setAttribute('state', 'approved');
      });
    </script>
  </body>
</html>
```

From `expenses/`, serve the app on a different port.

```sh
python3 -m http.server 8001 --bind 127.0.0.1 --directory src
```

Open `http://127.0.0.1:8001/`. Select **Simulate approval** and watch “Pending review” change to “Approved”. Stop the registry server on port 8000, reload the app and try again. The app still works because it owns the installed source. In a real application the service authorizes the change and returns the new state.

## What the registry publishes

The producer has four files. Keep the [MIT license](https://gitlab.com/otherhours/primer/-/blob/main/LICENSE) in `registry/LICENSE` when reusing this example.

### The shared vocabulary

Save **`expense-labels.js`** in `registry/`. Another team can install this helper alone if it needs the same wording in an email or a report.

```js
const labels = new Map([
  ['pending', 'Pending review'],
  ['approved', 'Approved'],
  ['rejected', 'Rejected'],
]);

export function expenseLabel(state) {
  return labels.get(state) ?? 'Unknown status';
}
```

### The browser element

Save **`expense-status.js`** beside the helper. Updating the `state` attribute changes the visible label. Missing or unfamiliar states show “Unknown status” so the app never implies that an expense was approved.

```js
import {expenseLabel} from './expense-labels.js';

class ExpenseStatus extends HTMLElement {
  static observedAttributes = ['state'];

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  render() {
    const label = expenseLabel(this.getAttribute('state'));
    if (this.textContent !== label) this.textContent = label;
  }
}

if (!customElements.get('acme-expense-status')) {
  customElements.define('acme-expense-status', ExpenseStatus);
}
```

### The manifest

Save **`registry.json`** in the same directory. For your own registry, change the name and homepage. Use your namespace in both `registryDependencies` and the app’s `components.json`.

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "acme",
  "homepage": "https://ui.example.com",
  "items": [
    {
      "name": "expense-labels",
      "type": "registry:item",
      "title": "Expense labels",
      "files": [
        {
          "path": "expense-labels.js",
          "type": "registry:file",
          "target": "@ui/acme/expense-labels.js"
        },
        {
          "path": "LICENSE",
          "type": "registry:file",
          "target": "@ui/acme/LICENSE.txt"
        }
      ]
    },
    {
      "name": "expense-status",
      "type": "registry:item",
      "title": "Expense status",
      "registryDependencies": ["@acme/expense-labels"],
      "files": [
        {
          "path": "expense-status.js",
          "type": "registry:file",
          "target": "@ui/acme/expense-status.js"
        }
      ]
    }
  ]
}
```

| Field | What it controls |
| --- | --- |
| `path` | Source file the builder reads in the producer project. |
| `target` | Destination in the consumer. `@ui` follows its configured UI alias. |
| `registryDependencies` | Other registry items to copy. Qualify the helper with `@acme/` so it comes from the same configured registry. |
| `dependencies` | npm packages to install when the item needs them. This example uses browser APIs only. |

To add another component, declare an item with its own file target. Reuse `@acme/expense-labels` wherever you need the vocabulary. Build again and install the new item by itself in a clean project to catch missing dependencies. See the [manifest reference](https://ui.shadcn.com/docs/registry/registry-json) and [item fields](https://ui.shadcn.com/docs/registry/registry-item-json).

## Publish a release on GitLab Pages

Use a dedicated project for this example. In the producer directory, keep the tested JSON under a fresh version. The second command stops if the version already exists.

```sh
mkdir -p releases
mkdir releases/1.0.0 && cp public/r/*.json releases/1.0.0/
```

Commit the source, license and `releases/` after review. Keep `public/` out of version control. Retain earlier releases so apps pinned to them can still install. Protect released files against edits in review and CI.

For a new public registry, this manual job in `.gitlab-ci.yml` publishes all reviewed releases. [GitLab Pages](https://docs.gitlab.com/ci/yaml/#pages) requires a nonempty `index.html`. If your project already publishes a site, copy the releases into its existing output directory and keep its current home page and deployment job.

```yaml
publish-registry:
  image: alpine:3.22
  script:
    - mkdir -p public/r
    - cp -R releases/. public/r/
    - echo '<!doctype html><title>Acme</title><h1>Acme registry</h1>' > public/index.html
  pages: true
  rules:
    - if: '$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'
      when: manual
```

Confirm the project’s visibility and Pages access settings before running the job. A public registry exposes every embedded source file. For internal code, protect the index, items and dependencies with an authenticated endpoint. The [enterprise example](enterprise.md#share-a-status-across-applications) shows how to pass a token at install time.

After publication, use the actual Pages URL, including any project path, in place of `https://ui.example.com`. Change the consumer’s `@acme` entry to pin the component and its dependency to the same release.

```json
{
  "registries": {
    "@acme": "https://ui.example.com/r/1.0.0/{name}.json"
  }
}
```

Repeat the clean install from that URL. If `list` fails, check that `r/1.0.0/registry.json` returns JSON. A sign-in page or a site’s HTML fallback can look like a successful HTTP response.

## Review an update

On a branch in the application, point `@acme` to the next reviewed release. Inspect the changes before installing.

```sh
npx shadcn@4.21.1 add @acme/expense-status --diff
```

Review changes to the helper, file destinations, licenses and any new package dependencies. Reconcile local edits, install the reviewed files and test the app. Commit the version change and installed source together so a revert restores both.

Primer uses a custom builder to generate its [React index](/r/registry.json), [Web Component index](/r/web/registry.json), foundations and checksums. Both registries follow the same install model. Use [React](react.md) or [Web Components](web-components.md) alongside your own namespace for shared controls.
