# Primer Web Component Implementation Plan

Build Primer into a Web Component design system that owns reusable controls, their appearance, and their interaction behavior. Prove the model with one shared select in Fable and Wick before expanding the component catalog. Keep the existing token and terminal interfaces available throughout the work.

The first release should let a React application and a plain JavaScript application consume the same component implementation and receive the same interaction fix through a Primer upgrade. Online applications load a hosted browser bundle from Primer's existing Vercel origin. Wick's offline tools copy the matching immutable release into their repository and package it locally.

Primer does not need npm publishing or a private package registry. Its own build can still use npm to install development dependencies and run scripts. Consumer applications load the finished browser files and keep only the local adapters and type declarations they need.

## Delivery milestone progress

The first delivery milestone is implemented as `0.3.0-dev.0`. A passive `<primer-badge>` proves the self-contained runtime, scoped themes, hosted readiness, and local-copy paths. The build produces an explicitly marked development distribution; it does not create a stable release or advance a channel.

Hosted examples and a real React fixture exercise registration, matching JavaScript/CSS, delayed and failed requests, duplicate builds, and native fallback. Wick receives the same verified runtime and theme files and packages them in its offline studio, with a separate badge example and its existing controls retained. Browser checks cover Chrome and WebKit, including local files and the opaque iframe. The shared select and Fable's application migration remain the next implementation stages.

Use [the element guide](elements.md) for implemented commands, APIs, and development-preview paths. Stable release publication and channel promotion still require the tagged-source release workflow below.

## Ownership

| Primer owns | Applications own |
| --- | --- |
| Semantic tokens, default themes, typography, density, and motion | Selection of supported themes and density for a product surface |
| Component markup, visual states, keyboard interaction, focus, and accessible names | Data fetching, permissions, persistence, and business validation |
| Public properties, attributes, events, methods, and supported styling hooks | Mapping domain data into component inputs and responding to component events |
| Component documentation, browser checks, compatibility policy, and release artifacts | Page composition, routing, editor commands, and product illustrations |

Primer components may contain substantial UI behavior. A select can own filtering and keyboard selection while Fable decides how a chosen status is saved. A future dialog can own focus management while an application decides what its confirmation action does.

Product patterns can become shared components later when their purpose and behavior repeat. The first release establishes a reliable control boundary without relocating application workflows.

## Planning baseline

These findings record the source audit before the delivery milestone. The proposed `primer-select` API below does not exist yet.

| Area | Current source and implications |
| --- | --- |
| Primer foundations | `package.json`, `tokens/*.yaml`, `styles/type.css`, and `specs/select.yaml` provide a private package, generated tokens, type rules, and component specifications. There is no Web Component runtime. |
| Primer delivery | `scripts/deliver.mjs` delivers token text, a checker, a contract, and a generated adapter. `tokens/destinations.yaml` lists Tally and Notami. Typography, binary fonts, and component bundles require delivery support. |
| Primer release checks | `scripts/tokens/release-check.mjs` checks token additions, removals, and type changes. Its current implementation does not protect a component API. |
| Fable pilot | `/Users/hgo/repos/fable/src/ObjectProperties.tsx`, in `ScalarField`, renders schema-defined single selects. Book Status is a small existing example; user-defined properties can have larger option sets. |
| Fable behavior | `ObjectProperties.tsx` owns draft, saving, disabled, and error states. An empty selection clears the property. `src/object-model.ts` validates saved choices. Author and other built-in relations are multiple selections and belong to a later wave. |
| Wick pilot | `/Users/hgo/repos/wick/tools/cover-studio/index.html` contains the Palette select. `app.js` supplies 31 palette choices, redraws the SVG after selection, reveals custom colors, and assigns a value programmatically during Randomize. |
| Wick delivery constraints | Cover Studio opens through `file://`. `scripts/prepare-studios.mjs` also turns it into a self-contained document inside the desktop app's opaque iframe, with hashed inline scripts and no network access. |

Use Cover Studio for Wick's first integration. Cleanup currently uses filter buttons, so inserting a select there would create a new interaction solely for the experiment.

## Architecture decisions

### Component implementation

Use Lit and TypeScript with open shadow roots. Lit supplies reactive properties, templates, and lifecycle handling; public APIs remain standard custom elements and DOM events. Use explicit property declarations initially to keep decorator configuration out of the adoption path. This is an implementation choice for the first slice, based on [Lit's component model](https://lit.dev/docs/).

Keep the existing private `@hyugin/primer` package as Primer's build project. Preserve its root export, CSS exports, and terminal adapters. Neither pilot installs a Primer package, and component code must not become a transitive import of the token or terminal entry points.

Proposed source layout:

```text
src/elements/
  index.ts                 exported classes without registration
  define.ts                explicit definePrimerElements function
  browser.ts               self-contained script registration entry
  loader.ts                hosted entry selecting one immutable release
  select.ts                primer-select implementation
  shared/
    base-styles.ts
    events.ts
tests/browser/
examples/elements.html
scripts/build-elements.mjs
scripts/build-releases.mjs
releases/                  retained immutable release artifacts
release-channels.json      compatible channel to exact release mapping
```

Add TypeScript, a direct Vite build dependency, Lit, and Playwright as needed. Preserve the existing token build as its own stage. Introduce `build:elements`, `check:elements`, and `test:browser`; compose those stages into the complete validation commands. Browser tests need their own explicit test discovery so the existing Node test runner does not attempt to execute them.

Produce these artifacts from the same component source:

- One self-contained classic runtime, `primer-elements.js`, used by both hosted applications and Wick's desktop packaging. Include Lit and internal component styles. The runtime has no unresolved package imports, dynamic imports, network dependencies, or secondary JavaScript chunks.
- A small hosted loader, `primer.js`, that selects an exact release and loads its immutable runtime and required scoped theme stylesheet together. This loader is the normal entry for Fable; Wick uses the runtime directly with its copied stylesheet.
- TypeScript declarations exposing an `HTMLElement`-based public element interface without imports of Lit's implementation types. Verify them in an isolated consumer with no Lit dependency and `skipLibCheck: false`. Declarations are compile-time files; loading hosted JavaScript does not make types available to TypeScript automatically.

An ESM output can be added later for consumers that need it; it is not required for either pilot. The classic runtime registers on execution and must load before the studio's application script. Registering the same build twice is harmless; a different build attempting to claim the same tags produces a clear diagnostic. Support one Primer runtime version per document. An iframe has its own registry.

### Hosted delivery and offline copies

Use the existing Primer Vercel project for a static asset distribution directory alongside its documentation. These are planned routes on `https://primer-opal.vercel.app`, not currently available endpoints:

| Path | Purpose |
| --- | --- |
| `/channels/0.3/primer.js` | Mutable loader following compatible stable `0.3.x` releases. |
| `/releases/0.3.0/primer.js` | Immutable loader pinned to exactly `0.3.0`. |
| `/releases/0.3.0/primer-elements.js` | Immutable, self-contained runtime shared by hosted and offline consumers. |
| `/releases/0.3.0/primer-components.css` | Required scoped foundation and theme rules for that release. |
| `/releases/0.3.0/manifest.json` | Version, source revision, file checksums, and companion asset inventory. |
| `/releases/0.3.0/primer-elements.d.ts` | Framework-neutral public declarations for local compile-time use. |

Include the API metadata, contracts, and optional typography/font assets in the release inventory. Release candidates use exact paths such as `/releases/0.3.0-rc.1/`; they never enter the stable channel automatically.

Before 1.0, use a channel for each minor release line because the existing versioning policy allows breaking changes in a new minor. `/channels/0.3/` accepts compatible patches and never advances to `0.4`. After 1.0, a major channel such as `/channels/1/` can follow compatible minor and patch releases. Every channel update still passes the API, behavior, and theme compatibility checks.

Generate the channel loader from `release-channels.json`. Embed the selected immutable release paths in the loader rather than independently floating the JavaScript and CSS URLs. Resolve assets against the loader's origin so the same release works on a preview host and in production. A channel change selects a complete release; a browser must never combine one release's runtime with another release's required theme.

Expose a small browser loading API with `window.Primer.ready` and the resolved runtime version. Readiness requires successful runtime registration and required stylesheet loading. Use a bounded timeout and a documented load-error path; `customElements.whenDefined()` alone does not prove stylesheet readiness and can wait indefinitely after a network failure. The app-owned bootstrap must also handle the loader request itself failing: the global does not exist until that script executes.

Fable keeps the existing native select usable during loading, on failure, or on unsupported browsers. Enhance the pilot control after readiness without blocking the rest of the application. Preserve its current value, draft, and focus during enhancement. If loading times out, retain the native control for that document; a late script must not force a switch underneath a user. Do not race a second runtime version as an automatic network fallback.

Hosted compatibility updates take effect on the next load or reload after revalidation. Already-open pages keep their registered runtime; there is no polling, push update, or hot replacement of custom element definitions. A newly used API still requires a deliberate declaration refresh and application change. A compatible fix to an existing API can reach Fable without rebuilding or redeploying it.

For caching, use `Cache-Control: public, max-age=0, must-revalidate` for channel loaders and avoid stale CDN responses, initially with `Vercel-CDN-Cache-Control: no-store`. Give immutable release files `Cache-Control: public, max-age=31536000, immutable`. Keep all required assets from every supported release available across production deployments. [Vercel documents separate browser and CDN cache controls](https://vercel.com/docs/caching/cache-control-headers).

Retain immutable artifacts under `releases/`, verify existing release hashes before adding a release, and copy the archive into `site/releases/` during the site build. Generate channel loaders into `site/channels/`. Tag the component source first, build its archive from that exact tag, and publish the archive and channel mapping in a separate publication commit. The manifest records the source tag's commit, avoiding a self-reference to the commit containing the manifest. Never clear old release paths when publishing a new site. Implement equivalent headers in `vercel.json` and the prebuilt Build Output API configuration produced by `scripts/vercel-output.mjs`; the current prebuilt configuration contains only `version: 3`. Validate both deployment paths rather than assuming one inherits the other's headers.

Wick copies `primer-elements.js`, the matching stylesheet, required declarations/metadata, and the manifest from an exact release. Its preparer inlines the runtime and CSS into the desktop studio. No hosted loader, network fallback, or remote URL enters that offline document. The local runtime and CSS must match the hosted release's checksums before inlining. A Primer deployment does not update an installed Wick: refreshing its local release and rebuilding remains deliberate.

### Themes and shadow styles

Keep YAML as the token source. Generate an additional scoped stylesheet for component islands, leaving the current `tokens.css` interface available to existing consumers. Fable and Cover Studio receive named theme adapters with documented semantic mappings and compact control density. Preserve their product layout and surrounding typography during the trial; review any color adjustments needed for contrast explicitly.

Internal styles read inherited semantic custom properties. Do not copy page-wide `:root` declarations into shadow roots or set a complete theme on every host. Explicitly provide internal typography, focus, box sizing, disabled, and reduced-motion rules: the existing type stylesheet's selectors do not enter shadow roots. [Lit documents the styling and inheritance boundary](https://lit.dev/docs/components/styles/).

Load fonts once at document level when a consumer selects them. Both pilot adapters can use their current system fonts, so the Wick iframe needs no font request or policy relaxation. The complete foundation bundle still includes Outfit and its license for consumers using Primer's default theme.

Expose semantic tokens and a small, documented set of styling parts. Keep structural changes behind component properties and variants. New public variables or theme adapter declarations need intentional support in `scripts/tokens/check.mjs`, which currently rejects Primer variable declarations outside a generated adapter. Do not bypass that check across an entire application.

### First component contract

Implement `<primer-select>` as a finite, single-selection control with optional search. Short lists use select-only interaction; searchable lists filter existing options. Typed text is never a new saved value. Multi-select, async fetching, custom option renderers, and virtualization are later extensions.

| API | Proposed contract |
| --- | --- |
| `options` property | Readonly array of `{value: string, label: string, disabled?: boolean}` with unique values. Support an explicit `{value: '', label: 'Not set'}` choice so users can clear a selection by keyboard or pointer. Empty string is reserved for no selection. Structured data is passed as a property, not serialized into an HTML attribute. |
| `value` property | Current committed string. Programmatic assignment updates the display and form value without emitting a user-change event. |
| `defaultValue` property | Initial value restored by native form reset. |
| Attributes and primitive properties | `label`, `description`, `placeholder`, `disabled`, `required`, `name`, and `searchable`. Final spelling and reflection rules are recorded in the API manifest. |
| `primer-change` event | One event for a changed, committed user selection, with `detail: {value: string}`, `bubbles: true`, and `composed: true`. Re-selecting the existing value emits no change. |
| Labeling and errors | A visible label and description associated with the internal focusable control; a documented external validation message API. Do not assume an app's external label automatically crosses the shadow boundary. |
| Methods | `focus()`, `checkValidity()`, and `reportValidity()` with documented behavior. |
| Form participation | Form-associated custom element using `ElementInternals`: submission value, required validation, disabled fieldsets, reset, and state restoration. Empty string is the clear value. |

Make query text and highlighted options private UI state. Search, highlighting, Escape, and external property updates must not trigger persistence or redraw callbacks. Prevent internal search events from accidentally acting as a public committed selection. Define what happens when an externally supplied value is missing from the options; never silently choose the first option.

Follow the [ARIA combobox interaction pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) for the selected mode. Define arrow keys, Enter, Escape, typeahead, Tab, focus, empty results, and disabled options before implementing them. Keep focus and ARIA references within a coherent shadow tree. Test popup placement in the top layer, scrolling containers, and nested dialogs; an iframe remains a physical boundary that a popup cannot escape.

Native form behavior is part of the component contract even though neither initial application callsite submits a form. Verify it in real browser fixtures using [ElementInternals](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals), and test assistive technology behavior directly.

## Implementation sequence

Each slice ends with a working result and an acceptance gate. Complete the shared contract and component before starting the two application integrations; those integrations can then proceed in parallel against the same candidate release, hosted for Fable and copied for Wick.

### Slice 1 Establish ownership and build the delivery path

**Work:** revise Primer's local ownership guidance, add the component build, create a plain HTML fixture and a minimal React fixture, and prove the hosted loader and local runtime paths. Serve a candidate archive from a local static fixture host first. A temporary internal test element can verify registration before the select is complete.

Update `AGENTS.md`, `README.md`, the design principles, web usage, accessibility, contributing, repository, and token procedure guides, plus `skills/primer-design/SKILL.md`. Replace the universal foundation-only boundary with the ownership table above. Retain the separate status of unadopted consumers. Imported upstream design skills stay as reference material.

Add release assembly for the hosted archive, channel mapping, and an offline Cover Studio delivery destination. Fable receives loading configuration, a thin adapter, and a declaration snapshot; it does not receive a bundled runtime import. Copy binary assets correctly, include every runtime dependency, and retain version, source commit, and SHA-256 provenance. Preserve current Tally/Notami delivery behavior. Extend tagged delivery to support immutable prerelease tags such as `v0.3.0-rc.1`; retain the clean-source guard and add exact package-version/tag agreement. Compare a release line against its previous stable release and validate ordered candidates within that line, so additions between release candidates do not incorrectly require another minor bump.

**Gate:** hosted and offline browser fixtures and local TypeScript declarations work with Primer's sibling checkout unavailable and no consumer-installed Primer or Lit. The hosted fixture waits for one release's runtime and theme and remains usable when either request is delayed or blocked. The local bundle loads from a file and in an offline sandbox matching Wick's policy. Record the supported browser/webview baseline, including Wick's current macOS 13 deployment target. Existing foundation exports and checks still work. No registry publishing step is required.

### Slice 2 Build and document primer select

**Work:** implement the agreed API, scoped themes, form integration, keyboard behavior, and popup placement. Add browser tests and a live catalog example using an exact hosted release, plus an offline fixture using the matching local runtime. Include short and long option sets, long labels, empty and disabled choices, controlled updates, and a real HTML form.

Generate `custom-elements.json` or equivalent machine-readable API metadata and TypeScript declarations from the implementation. Check the metadata against the authored select specification. The docs must show actual properties, events, supported styling, and usage constraints. Render component specimens on the client so Astro's server build does not import browser-only registration code.

Extend release checks to cover component properties, attributes, events and payloads, methods, slots, parts, defaults, public CSS properties, theme selectors, density names, and adapter mappings. Treat changed interaction or form semantics as compatibility changes recorded in the changelog and verified by behavior tests; an API diff cannot detect those changes automatically.

**Gate:** component and form fixtures pass in Chromium, Firefox, and WebKit. Check required form and popup APIs against the declared minimum webview, rather than inferring support from current WebKit alone. Where the shipped baseline lacks required support, keep the existing native select as a tested fallback and enhance it only after the feature check passes. Complete a keyboard and VoiceOver pass, light/dark review, compact density review, narrow layout and zoom checks, reduced-motion check, and a hostile host stylesheet test. Record bundle size and establish a budget for subsequent releases.

### Slice 3 Adopt the select in Fable

**Work:** add the hosted loader to Fable's document loading path, initially pinned to an exact candidate release. After the first stable release is verified, select `/channels/0.3/primer.js` for compatible automatic updates. The application does not import or bundle Primer's runtime and does not install a Primer npm package. Allow only the required asset origin in any applicable script/style policy and verify loading from Fable's actual deployed origin.

Keep the public declaration snapshot under a local directory such as `src/types/primer/`, recording its source release. Use an asynchronous app-owned bootstrap that handles the loader element's load, error, and timeout, tolerates an absent `window.Primer`, then awaits `window.Primer.ready`. The application and native control render immediately rather than waiting for remote script execution. Add a small local adapter, `src/ui/PrimerSelect.tsx`, that provides typed props, uses that readiness state, and translates `primer-change` into the existing callback. It must not reimplement selection behavior. Loading failure leaves the native path usable. React supports custom elements, but properties and event handling require deliberate wiring; use the [React custom element guidance](https://react.dev/reference/react-dom/components#custom-html-elements).

Replace only the `field.kind === 'select'` branch in `src/ObjectProperties.tsx`. Map string options to value/label pairs and preserve empty-string clearing, attempted drafts, async saving, disabled state, and the existing error display. Use search for sufficiently long lists; keep Book Status's short-list interaction simple. Leave relationship fields, object type editing, Tiptap, and other controls in their current implementations.

**Gate:** Book Status saves, survives reload, and clears from an existing value through the explicit Not set choice, by both keyboard and pointer. A user-defined long select works by pointer and keyboard. Querying and cancellation never save. Committing a changed choice saves once; an external rerender does not create a save loop. Saving disables the control, and failed saves retain the attempted value and current error behavior. Read mode remains text. The control works at a 390px viewport. Delayed, blocked, failed, or late hosted requests do not blank the control, lose its draft, or interrupt focus; explicitly block the initial loader as well as its runtime and CSS requests. Ordinary application features remain usable. Confirm Primer's runtime is absent from Fable's compiled JavaScript.

Run the existing `npm run build` and focused `npm test -- tests/object-ui.spec.ts`, then the production-build mode `FABLE_TEST_BUILD=1 npm test -- tests/object-ui.spec.ts`. Extend those tests to use the custom control's accessible interface instead of native-only select helpers.

### Slice 4 Adopt the select in Wick Cover Studio

**Work:** copy the same immutable candidate release used by Fable into `tools/cover-studio/vendor/primer/`, checking the release manifest. Finish loading its local stylesheet and registering the self-contained classic runtime before `app.js`; do not use the hosted loader in Wick. Replace only the Palette control in `index.html`; supply existing palette IDs and names from `PALETTES` in `app.js`, with `mint-indigo` initially selected and search enabled.

Remove Palette from the generic native `input` redraw loop and handle committed `primer-change` once. Preserve the Custom colors visibility rule and programmatic Randomize assignment. Color recipes, SVG generation, copy behavior, and export remain in Cover Studio. Frame and Photo keep their existing selects.

Update `scripts/prepare-studios.mjs` to read and hash the vendored runtime and theme stylesheet, inline them into the generated document before application initialization, and recalculate all script policy hashes. Keep the bridge ordering stable. The component must work without access to parent styles, browser storage, a server, a remote font, or a remote runtime.

Update `scripts/prepare-studios.test.mjs`: replace its fixed two-script assumption with assertions about expected scripts, ordering, complete hashes, deterministic output, and absence of external runtime dependencies. Add Cover Studio browser tests to the existing Playwright setup; it currently provides an Icon Studio project rather than a Cover Studio suite.

**Gate:** the default palette and preview match current behavior; user selection changes the palette and redraws once; search and Escape leave the SVG unchanged; Custom colors still reveals editable fields; Randomize updates both the control and cover. Verify the scrolling sidebar and iframe boundaries. Standalone `file://` and the packaged desktop iframe both work offline without console or policy errors. Copy and desktop Save SVG retain their current bridge behavior.

Run `node --test scripts/prepare-studios.test.mjs`, `npm run desktop:check`, and `npm run build --prefix desktop/frontend`. After the browser suite passes, run `npm run desktop:build -- --skip-install` and `npm run desktop:verify`, followed by an actual macOS webview check. WebKit automation complements that installed-app check.

### Slice 5 Prove hosted upgrades and release the offline copy

**Work:** after both pinned pilots pass, graduate the candidate to the first stable component release, provisionally `v0.3.0`, subject to the release diff. Retain its immutable artifact archive and point the `0.3` channel at it. Configure Fable to use that channel as its initial stable integration.

Then make one useful interaction or accessibility correction that preserves the API, release a compatible patch, and update the channel. Verify that the fix reaches Fable after reload without rebuilding, redeploying, or modifying Fable. An exact pinned consumer must stay on its prior release. Wick initially remains on its local release; deliberately refresh its copy to the same patch and verify the fix after the desktop build. No component logic should be copied into either adapter.

The release inventory includes runtime files, scoped theme adapters, optional foundation/type/font assets with valid paths, declarations, API metadata, contract, and checksums. Verify artifacts were built from the tagged source, retain every supported immutable release path, and reject stale or modified output. Verify the archive against Wick's snapshot and exclude vendored builds from scans of application-authored styling.

Extend `scripts/site-assets.mjs`, `scripts/vercel-output.mjs`, the site checks, and the deployment guide for the archive and channel routes. Test header generation for both normal builds and prebuilt deployment output. Stage and inspect the hosted candidate using the existing Vercel project before moving a production channel. Verify actual JavaScript/CSS response types and cache headers, successful cross-origin loading, and stylesheet/font paths. A successful local site build alone does not establish deployed cache behavior.

**Gate:** Fable demonstrably receives the hosted patch on reload with its build unchanged; an already-open page and exact pinned consumer retain their versions. Wick loads without network access and changes only when its local release is deliberately refreshed. Both applications can identify their loaded Primer version and work independently of a sibling checkout. Existing release URLs and hashes remain unchanged after a new deployment.

For hosted rollback, change the channel to a previous complete immutable release and redeploy that mapping while retaining the entire archive. Reload Fable and verify the previous runtime and matching theme load together. For Wick rollback, restore its prior local runtime, stylesheet, declarations, and manifest, then rebuild and reload. Never replace a custom element definition in a running document. A rollback deployment must not remove newer immutable files that pinned consumers may still use.

Document what was shared, what the adapters needed, actual bundle sizes, remaining integration costs, and unresolved browser issues. Release only when the agreed behavior and accessible interaction checks pass.

### Slice 6 Expand from actual consumer needs

Choose the next components from repeated work in Fable and Wick: button, text field, and dialog are likely candidates. Before replacing either app's dialogs, verify that the shared dialog can handle nested content, focus return, cancellation, and the application's save/error flows. A component enters Primer with its API, themes, browser tests, and documentation together.

Keep Tally, Site, and Wick's Go terminal outside the first migration. Existing consumers continue to use foundations independently. Add an Angular and server-rendered HTML/JSP integration exercise when the first cross-framework component is stable; the personal pilot establishes React/plain-JavaScript evidence, and workplace adoption needs its own integration checks.

## Work size and coordination

| Slice | Relative size | Dependency |
| --- | --- | --- |
| 1 Ownership and hosted delivery foundation | Medium | First |
| 2 Select implementation and browser contract | Large | Slice 1 |
| 3 Fable integration | Medium | Select contract and candidate bundle |
| 4 Wick integration and offline packaging | Medium to large | Select contract and candidate bundle |
| 5 Hosted update, offline refresh, and rollback rehearsal | Medium | Both pilots |
| 6 Additional components | Chosen individually | Pilot findings |

The largest uncertainties are accessible select behavior, form integration, popup behavior in the desktop iframe, and reliable hosted startup. Resolve them before estimating a larger component catalog. Use small commits per slice and separate application commits so each consumer can revert independently. Re-read the working files before edits because Wick's desktop integration is under active development.

The immediate first task is Slice 1: revise the ownership contract and make a minimal hosted component load in a React fixture while the identical runtime works locally in Wick's offline sandbox. That establishes both delivery paths without npm publishing before investing in the full select.
