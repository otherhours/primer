# Use Primer in an enterprise application

Two people open the same travel expense. One can correct the amount. The other can only read it. Both need the same table, the same keyboard controls and an accurate total. What happens if someone else changes the amount while the editor is open?

Try a [concurrent edit](/patterns/#concurrent-edits) or [recover from a failed save](/patterns/#optimistic-updates) before wiring up the service.

Try the starting point in [Workspace](/components/workspace/). Choose **Travel** under **Category**, open **Totals** and check the single expense of −$67.50. Close the popover, select **Central Station** and edit the amount. Reloading restores the sample data.

This guide takes that Atlas-inspired example into a fictional company, Acme. Its finance team already has a records service and an editor. We'll replace one results table, keep the existing save path and share a review status with a second app. The service and company registry below are examples you supply.

## Install two controls

Start on a branch of a [React app configured for Primer](react.md#add-to-an-existing-application). To try this in isolation, extract the [Vite starter](/examples/primer-react-vite.zip) and run `npm install` there first.

```sh
npx shadcn@4.21.1 add @primer/button @primer/data-table --dry-run
```

Review the proposed paths, especially if you already have local controls. Then install the two items.

```sh
npx shadcn@4.21.1 add @primer/button @primer/data-table
```

Both items share `@primer/foundation`. Import `@/components/ui/primer/foundation.css` once at the app entry point and put the results inside a `.primer` container with `data-primer-theme="system"`. The starter already loads the CSS and sets the theme.

## Render one page of expenses

Save this as `src/ExpenseResults.tsx`. Pass in the current query state, a retry callback and the function that opens your editor. The service supplies `canEdit` for each visible row. Readers see “Read only” in place of the edit button.

```tsx
import { Button } from "@/components/ui/primer/button"
import { DataTable } from "@/components/ui/primer/data-table"

type Expense = {
  id: string
  name: string
  cents: number
  canEdit: boolean
}

type Props = {
  result:
    | { state: "loading" }
    | { state: "error" }
    | { state: "ready", rows: readonly Expense[] }
  onRetry: () => void
  onEdit: (id: string) => void
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD"
})

export function ExpenseResults({ result, onRetry, onEdit }: Props) {
  if (result.state === "loading") {
    return <p role="status">Loading travel expenses…</p>
  }
  if (result.state === "error") {
    return (
      <div>
        <p role="alert">We couldn't load travel expenses.</p>
        <Button variant="outline" onClick={onRetry}>Try again</Button>
      </div>
    )
  }
  return (
    <DataTable
      caption="Travel expenses"
      rows={result.rows}
      rowKey={row => row.id}
      empty="No travel expenses match these filters."
      columns={[
        { id: "name", header: "Expense", cell: row => row.name },
        { id: "amount", header: "Amount", align: "end",
          cell: row => usd.format(row.cents / 100) },
        { id: "actions", header: "Access",
          cell: row => row.canEdit ? (
            <Button variant="ghost" aria-label={`Edit ${row.name}`}
              onClick={() => onEdit(row.id)}>
              Edit
            </Button>
          ) : "Read only" }
      ]}
    />
  )
}
```

The [Data Table](/components/data-table/) can sort local rows with `compare`. Here the service filters and orders **all** matching expenses before pagination. Leave `compare` off and send sort changes to that service. Compute the total over the same authorized results and label it “All matching expenses”. Summing the visible rows would give page two a different answer.

### Try both access levels

In the starter, replace `src/main.tsx` with this fixture. It reports the selected ID in place of opening a real editor.

```tsx
import { useState } from "react"
import { createRoot } from "react-dom/client"
import { ExpenseResults } from "./ExpenseResults"
import "./index.css"

const rows = [
  { id: "3", name: "Central Station", cents: -6750, canEdit: true },
  { id: "9", name: "Airport shuttle", cents: -2400, canEdit: false }
]

function Preview() {
  const [message, setMessage] = useState("")
  return (
    <>
      <ExpenseResults
        result={{ state: "ready", rows }}
        onEdit={id => setMessage(`Editor requested for expense ${id}.`)}
        onRetry={() => location.reload()}
      />
      <p role="status">{message}</p>
    </>
  )
}

createRoot(document.getElementById("root")!).render(<Preview />)
```

Run `npm run dev`. Tab to **Edit** and press Enter. The message should identify expense 3. Airport shuttle should have no edit button. Try `result={{ state: "ready", rows: [] }}` for the empty state. In the application, have `onRetry` repeat the failed query with its original filters.

## Save without losing an edit

When `onEdit` runs, load the current record and its strong ETag. Suppose Central Station returns `"v7"`. Send `If-Match: "v7"` with the update. Use the tag for that individual record, even if the list response has a tag of its own.

The service must [check access on every request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). Scope reads, counts and writes to the signed-in person's organization and permissions. Validate the allowed fields, amount and review state on the server. Check the version and write the change atomically.

| What happened | What the editor does |
| --- | --- |
| Save is pending | Prevent duplicate submissions. Keep the draft and show “Saving…”. |
| The amount fails validation | Keep the editor open. Associate the message with the field using `aria-describedby`, set `aria-invalid` and focus the first invalid field. |
| Someone else saved first | On [412 Precondition Failed](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match), show the new amount beside the draft. Ask the editor to reconcile them before submitting with the new tag. |
| Permission was revoked | Stop editing, clear protected data from the view and refresh access. Explain why the action is unavailable. |
| The connection drops | Keep the draft in memory. Read the record again to see whether the write succeeded before offering a retry. |
| The service confirms the save | Refresh the rows and total together. Announce the result. Restore focus to **Edit** or the filter if the row left the view. |

## Share a status across applications

Suppose Finance and Support both display “Pending review”. Give the finance team ownership of the wording and the platform team ownership of the release. Follow [Build a registry](registry.md) to publish `@acme/expense-status` and its `@acme/expense-labels` dependency. Both apps can use the same custom element, even if Support renders HTML on the server. The service still decides who may approve an expense.

```html
<acme-expense-status state="pending">Pending review</acme-expense-status>
```

### Connect a registry

To try this locally, [start the sample registry](registry.md#start-the-registry). Add `"@acme": "http://127.0.0.1:8000/r/{name}.json"` next to `@primer` in the starter’s `components.json`. Skip the token setup and go straight to the install commands below.

For private distribution, protect the index, item files and dependencies on your server. Use this `@acme` entry alongside `@primer` instead. Replace the example host with your own authenticated endpoint.

```json
{
  "registries": {
    "@acme": {
      "url": "https://ui.example.com/r/1.0.0/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ACME_REGISTRY_TOKEN}"
      }
    }
  }
}
```

Provide a read-only token through the [CLI environment](https://ui.shadcn.com/docs/registry/authentication) during installation. Keep the placeholder in source control. Keep the token out of browser bundles, URLs and logs. Test that an unauthenticated request cannot fetch either item before giving teams access.

### Install the shared element

Run these in the React app. Check that the dry run lists both the element and its labels.

```sh
npx shadcn@4.21.1 add @acme/expense-status --dry-run
npx shadcn@4.21.1 add @acme/expense-status
```

### Add the same status to React

In the browser-only Vite starter, set `compilerOptions.allowJs` to `true` in `tsconfig.json` so TypeScript can read the installed JavaScript. Add `status: string` to `Expense` and give the sample rows `status: "pending"` and `status: "approved"` respectively.

Add these imports and column definition to `ExpenseResults.tsx`. Insert `review` before the actions column in `columns`.

```tsx
import { createElement } from "react"
import type { DataColumn } from "@/components/ui/primer/data-table"
import { expenseLabel } from "@/components/ui/acme/expense-labels.js"
import "@/components/ui/acme/expense-status.js"

const review: DataColumn<Expense> = {
  id: "review",
  header: "Review",
  cell: row => createElement(
    "acme-expense-status",
    { state: row.status },
    expenseLabel(row.status)
  )
}
```

Check that Central Station now shows “Pending review”. In a server-rendered app, register the element only in the browser. The label can still render as text on the server. For shared interactions such as a menu, see [Primer Web Components](web-components.md).

## Ship to one team first

[Switch tenant themes](/patterns/#tenant-themes) and [test a page of results](/patterns/#pagination) with your target screen width. Try the [permission example](/patterns/#permissions) with both roles.

The registry copies source into each application. Publishing a new version leaves existing installations untouched. Finance can try a change before Support picks it up.

1. **Record the source.** Review the [Primer manifest](/r/manifest.json), item sources and dependency changes. For a frozen release, pin `@primer` to `https://otherhours.gitlab.io/primer/r/<revision>/{name}.json` with the full revision. Development snapshots may disappear on the next build. Keep the reviewed manifest, CLI version, installed sources, license notices, configuration and lockfile together.
2. **Rehearse the failure cases.** Build from a clean checkout with `npm ci` and the app's build command. Test a reader, an editor and a second organization. Check that a reader cannot submit an edit and that another organization's expenses never enter the rows or totals. Open the same record twice, save once and confirm the second draft survives the conflict.
3. **Pilot the results view.** Put the table behind an app flag for Finance. Try an empty query, a failed request and a retry. On a phone and with a keyboard, check amount readability and focus after save in both themes. Compare the total with the old view using identical filters.
4. **Expand or revert.** If totals diverge or edits disappear, switch back to the previous view. Revert the source, configuration and lockfile together. Once the pilot passes, repeat it for the next team. Review future changes with the [manifest comparison tool](/r/diff.mjs) and preserve local edits.

For concrete pilots in Atlas, Openband, Wick and Tally, see [Adopt Primer one workflow at a time](adoption.md).
