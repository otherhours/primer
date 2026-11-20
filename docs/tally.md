# Tally and Fable integration reference

Tally is the repository name for the current Fable application. Primer 0.4 extracts selected Fable decisions into shared tokens and guidance; it does not replace the application's components or install a new theme. See [the source record](fable-foundations.md).

## Current source layers

| Area | Application source |
| --- | --- |
| Global surfaces, accent variables, fonts and transitions | apps/client/src/index.css |
| Appearance preference defaults | apps/client/src/lib/themes.ts |
| Active Dovli surface mapping and preference overrides | apps/client/src/routes/app.tsx |
| Shell theme primitives | packages/dovli-theme/src/appThemes.ts |
| App-owned generic controls | apps/client/src/components/ui/ |
| Library, folio and reading preferences | apps/client/src/components/library/ |
| Native animated artwork and player integration | packages/icons/src/; apps/client/src/components/layout/ |

## Semantic mapping

| Application decision | Primer role |
| --- | --- |
| Inner canvas / card / raised content | color.background.subdued / base / strong |
| Outer workspace / panel / floating surface | color.shell.canvas / panel / raised |
| Reading and supporting text | color.text.base / subdued / subtle |
| Primary action and label | color.accent.fill / on-fill |
| Accent text and keyboard focus | color.accent.base; color.focus |
| Necessary control border / decorative separator | color.border.base / subdued |
| Interface font / reading size | font.interface; font.reading-size |
| Navigation, touch and folio dimensions | workspace.* |

The generated shadcn adapter remains a reference for older variable-based integrations. It is not evidence that the current app imports it, and does not replace Dovli's independent surface mapping. Orange, Geist, and layer separation are now shared direction; contrast-safe action colors intentionally differ from Fable's vivid primitive.

## Adoption only when requested

Applications keep React and their current controls. Compare them against the [behavior guidance](component-guidance.md), then deliver a verified foundation snapshot from an authorized release. Preserve application font/accent preferences, portal scopes, disabled/loading behavior, and editor semantics. Check both themes, narrow widths, keyboard workflows, and actual saved work before changing a consumer.

Do not add a dependency on Primer's source checkout or edit a delivered generated copy by hand. Existing release delivery remains documented in [token procedures](token-procedures.md).
