---
name: primer-design
description: Build or review an application screen in Primer's Fable-derived visual style. Use for a workspace, inbox, reading surface, responsive UI, token mapping, or Primer design-system maintenance.
---

# Design with Primer

1. In a delivered kit, run `node <path-to-kit>/check.mjs --upstream` before changing the application. Continue when the local kit matches. When a revision is waiting, report its version and the changed files, then stop. Do not download the archive or replace the kit until the maintainer asks to apply that revision. If the status cannot be read, say so and continue with this kit. Skip this check in the Primer source tree.
2. Locate the standard relative to this file. In a delivered kit, open `DESIGN.md` beside this file. In the Primer source tree, open `../../docs/design-standard.md`. For repository maintenance, migrations, terminal work or imported design workflows, follow the source-only `REPOSITORY.md`.
3. Identify the screen's user job. Follow the standard's link to the relevant recipe, its screen specimen, and its desktop and phone images. For connected views, read each relevant recipe.
4. Copy that specimen and keep its classes. In a delivered kit the specimen is `screens/<name>.html`; link `tokens.css`, `styles/type.css`, `styles/controls.css`, and `styles/controls.js` from the kit. In the Primer source tree the specimen is `examples/screens/<name>.html` and those files are `dist/tokens.css`, `styles/type.css`, `styles/controls.css`, and `styles/controls.js`. Replace the sample content with the product's content. If the app already has a control, add the matching Primer class to it. Do not restate the control rules in the app. Read `contract.json` when you need a measurement: write its `css` variable. The `value` is already decided. Do not write a raw color, a raw length, or a new `primer-` class. If the screen needs a control that is not in the specimen, use a spec whose status is `guidance` and whose parts name tokens. If the spec is `outline`, or a measurement has no token, stop and report that Primer has not decided it.
5. Render a populated view in both appearances and at desktop and phone widths. Open an item by keyboard, check long content, empty states and a return path. Compare the result to the selected recipe's screenshots. In a delivered kit, run `node <path-to-kit>/check.mjs --verify <application-source-path>` with the application source, not the kit directory. The checker rejects unknown Primer variables, unknown `primer-` classes, raw colors, and raw lengths.
6. When reviewing a shared pattern, apply [Brad Frost’s Atomic Design principle](https://atomicdesign.bradfrost.com/chapter-2/). Test the pattern on a populated screen with representative content. If it fails, try the same content in a second screen that uses the pattern, when available. Use what you observe to identify the smallest change that addresses the cause: a semantic token, the shared component guidance, or the screen’s composition.
7. Report the screen you verified, the reference decisions you carried over, the checks performed and anything you could only inspect in source.

## Specify or review an atom

Use the button as the worked example. In the source tree, read `specs/button.yaml` and open the catalog’s Button page at `/components/button/`. In a delivered kit, read the `button` entry in the `specs` array of `contract.json` alongside the [Button catalog example](https://otherhours-primer.pages.dev/components/button/).

For another atom, document the choices someone building it must make: when to use it, its native semantics and accessible name, its parts and token roles, and how each supported variant and state behaves. Describe keyboard and focus behavior, then exercise those decisions in a working specimen with representative content at desktop and phone widths. Choose states and interactions that belong to the atom.
