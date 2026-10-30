# Token procedures

Primer is the visual source for Tally and Notami. Each app keeps its components. Primer owns the tokens, the guarantees, and the component specs.

## Levels of freedom

- **Standard.** Use the app's components and patterns that follow a Primer spec.
- **Composition.** Build a layout from those components and public tokens.
- **Extension.** A new component, variant, or visual style. Change the spec or the tokens in Primer first, then the app.

A composition rebuilt three times becomes a pattern. If it needs its own visuals, it becomes a spec.

## Who owns accessibility

Radix components in Tally and AFFiNE components in Notami carry keyboard behavior, focus, and labels. Specs require those behaviors. Apps own the accessibility of compositions they build. Primer's contrast guarantees cover the color pairs.

## Exceptions

An app may keep a `primer-exceptions.yaml` entry with an id, what, why, owner, and review date. Code that breaks a rule carries `primer-exception: <id>` on the same line, or in the first 40 lines when the whole file is the exception. `tokens:check` rejects an unknown id and an overdue review date.

## Versioning

The public name is the identity. Before 1.0, a breaking change bumps the minor version.

- **Major.** Remove or rename a public token, change a type, make a token internal, change the theme switch, remove a class, weaken a guarantee, remove a spec variant, or remove an adapter role.
- **Minor.** Add a token, accent, class, guarantee, spec, or variant. Deprecate something, with a check warning and a migrate entry. Change a value or an adapter mapping when every guarantee still holds.
- **Patch.** Fix a mistaken value, edit a description, or change something that is not public.

`npm run release:check` compares the current contract with the last `v*` tag and rejects a version that does not match the change.

## Releases

Tag `v*` and do not move a published tag. Protecting those tags is a GitLab setting. Primer does not publish to a CDN or a package registry. `npm run deliver -- <app>` writes a checksummed bundle into the app repo from a clean checkout of a release tag.

Neither app has received a bundle. Until an app's owner asks for adoption, `dist/adapters/` and the [Tally](tally.md) and [Notami](notami.md) guides are reference material.

## What stays out

No Figma file, no Supernova project, and no Primer web components. Apps keep React. Stylelint is not installed. Add it only after the dependency is approved. Custom properties are added only when a real composite needs them.
