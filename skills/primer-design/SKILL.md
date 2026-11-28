---
name: primer-design
description: Build or review an application screen in Primer's Fable-derived visual style. Use for a workspace, inbox, reading surface, responsive UI, token mapping, or Primer design-system maintenance.
---

# Design with Primer

1. In a delivered kit, run `node <path-to-kit>/check.mjs --upstream` before changing the application. Continue when the local kit matches. When a revision is waiting, report its version and the changed files, then stop. Do not download the archive or replace the kit until the maintainer asks to apply that revision. If the status cannot be read, say so and continue with this kit. Skip this check in the Primer source tree.
2. Locate the standard relative to this file. In a delivered kit, open `DESIGN.md` beside this file. In the Primer source tree, open `../../docs/design-standard.md`. For repository maintenance, migrations, terminal work or imported design workflows, follow the source-only `REPOSITORY.md`.
3. Identify the screen's user job. Follow the standard's link to the relevant recipe and view its desktop and phone images. For connected views, read each relevant recipe. Pick what transfers to the new app and which product-specific controls it needs.
4. Inspect the target application's existing markup, theme and interactions. Reuse its controls. Look up exact names and states in the kit's `contract.json` or the source tree's `dist/contract.json`. Apply semantic roles and preserve valid foreground/fill combinations. Implement the UI in the application's own stack.
5. Render a populated view in both appearances and at desktop and phone widths. Open an item by keyboard, check long content, empty states and a return path. Compare the result to the selected recipe's screenshots. In a delivered kit, run `node <path-to-kit>/check.mjs --verify <application-source-path>` with an existing source path.
6. Report the screen you verified, the reference decisions you carried over, the checks performed and anything you could only inspect in source.
