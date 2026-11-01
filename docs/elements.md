# Web Components and delivery

Primer's first Web Component milestone provides a passive `<primer-badge>` and the build, loading, and local-copy paths needed for later controls. The shared select, Fable migration, and broader component catalog remain [planned work](web-component-plan.md). Existing token, type, and terminal interfaces remain available independently.

This milestone produces a **development distribution**. A local build does not create a stable release, advance a channel, or deploy files to the production host. The paths below describe build output; they do not establish that an endpoint has been published.

## Ownership and badge API

Primer owns each shipped element's markup, appearance, interaction, accessible semantics, and public API. Applications own data, persistence, business validation, and page composition. Components use browser custom elements and open shadow roots; consumer applications do not install Primer or Lit.

```html
<div class="primer-components" data-primer-theme="dark">
  <primer-badge tone="accent">Ready</primer-badge>
</div>
```

| Surface | Contract |
| --- | --- |
| `tone` attribute/property | `neutral` (default), `accent`, or `critical`; the property reflects to the attribute |
| Default slot | Meaningful status text supplied by the application |
| `label` part | The internal `span`, exposed as `::part(label)` |
| `updateComplete` | Readonly promise for completion of a render update |
| Semantics | Noninteractive text; no live region, keyboard focus, form value, or change event |

Use text to communicate status; color adds emphasis. A future control's keyboard, form, or validation behavior is not implied by this badge. The foundation type stylesheet does not enter shadow roots. Component styles and the matching scoped theme stylesheet supply the element's internal appearance. Theme defaults use zero-specificity `:where()` selectors so application overrides win even when the hosted stylesheet loads after the application's own styles. Override tokens on the scope or an individual element; internal styles inherit them.

The badge uses `radius.base` (6px) for its corners. Changing its implementation
in Primer reaches an offline consumer after the updated snapshot is delivered
and the consumer reloads its document. An already packaged Wick app also needs
to be rebuilt and relaunched; its Network Refresh button only refreshes readings.

The scoped stylesheet supplies semantic variables on `.primer-components`. Set `data-primer-theme="light"` or `"dark"` on that same element; a theme attribute only on an ancestor does not switch this scope. It applies no page-wide reset. Variables inherit into the element's shadow root.

## Build and check

```sh
npm run build
npm run check:elements
npm run test:browser
```

The complete build keeps token generation separate from the element build and distribution assembly. The classic `primer-elements.js` runtime contains its implementation dependencies and registers the element on execution. It requires no ESM resolver, secondary JavaScript chunk, or runtime package install. Public declarations describe browser element interfaces without requiring Lit in a consumer's type checker.

`npm run build:elements` rebuilds the component artifacts. `node scripts/build-releases.mjs --development` assembles the current development files under `dist/distribution/development/current/`:

| File | Purpose |
| --- | --- |
| `primer.js` | Hosted loader selecting the matching runtime and theme |
| `primer-elements.js` | Self-contained classic runtime, also used offline |
| `primer-components.css` | Required scoped component theme rules |
| `primer-elements.d.ts` | Framework-neutral compile-time declarations |
| `custom-elements.json` | Public element API metadata |
| `manifest.json` | Version, build identity, source provenance, file sizes, and SHA-256 digests |

This component archive does not yet include the optional full token/type/font bundle. Existing foundation outputs remain separate; neither pilot needs a font download.

The development path is mutable and explicitly identified as development in its manifest. Do not treat it as a pinned release. The site build stages it at `/development/current/` for local preview. Use `npm run site:build` and `npm run site:preview` to inspect the staged output.

For a hosted preview containing only the component assets and smoke page, run:

```sh
npm run components:preview
```

This creates `work/component-preview/.vercel/output/` with seven static files and the matching cache configuration. It excludes the documentation, prototypes, brand assets, application source, and environment files. If the repository already has a Vercel project link, the packager copies only its project/team identifiers into the preview directory. Packaging does not create a project or upload files.

After checking the intended account and project from that directory, a preview can be deployed with:

```sh
vercel project inspect --cwd work/component-preview --scope hyugin1 --non-interactive
vercel deploy --cwd work/component-preview --prebuilt --target preview --project primer --scope hyugin1 --non-interactive
```

Use this component-only package when the task is to verify browser distribution. The separate `site:deploy` command publishes the full documentation and study site. Preserve deployment protection on previews and verify actual hosted response headers after upload.

## Hosted loading

Online consumers load `primer.js` as a classic browser script. The loader resolves its companion assets against its own URL, so a local preview or separate fixture host can serve the same distribution. It loads one build's stylesheet and runtime together.

After the loader script executes, it exposes:

| API | Meaning |
| --- | --- |
| `window.Primer.ready` | Promise resolving to `{version, buildId}` after both required CSS and runtime registration succeed |
| `window.Primer.version`, `buildId` | The selected build's identity |
| `window.Primer.status` | `loading`, `ready`, or `failed` |
| `window.Primer.error` | `null` or the loading error |

Readiness rejects on a bounded timeout, failed asset load, or runtime identity mismatch. The application must also handle the loader request itself failing: `window.Primer` does not exist until that script executes. Keep an app-owned fallback usable during startup and failure. A registered tag alone does not prove stylesheet readiness.

Load one runtime version per document. Loading the same build again is harmless; attempting to register a different build produces a diagnostic. Each iframe has its own registry. A hosted update takes effect on a later page load; it does not replace definitions in an already-open document.

## Local offline delivery

Wick uses the runtime and matching CSS directly, without the hosted loader. Its studio preparation can inline these files into the offline desktop document. Delivery copies the manifest's runtime inventory, including declarations and metadata, and checks its hashes; it omits hosted-only `primer.js`.

For a deliberate development copy from the repository root:

```sh
npm run deliver:wick
```

That command targets `../wick/tools/cover-studio/vendor/primer`. To choose a different location, use `node scripts/build-releases.mjs --development --deliver-wick /absolute/destination`.

For a plain local document, load the copied CSS and runtime before application code:

```html
<link rel="stylesheet" href="./vendor/primer/primer-components.css">
<script src="./vendor/primer/primer-elements.js"></script>
```

The development copy remains a development snapshot, identified by its manifest. In a real release, use the exact tagged archive instead. Keep runtime, CSS, declarations, and manifest together. Offline runtime identity is available through `window.PrimerRuntime.version` and `window.PrimerRuntime.buildId`.

A Primer deployment does not update an installed Wick. Refreshing its local copy and rebuilding the app remain deliberate operations. Existing Tally and Notami foundation delivery and their unadopted status are unchanged.

## Tagged releases and channels

`npm run release:assemble` (`node scripts/build-releases.mjs --release`) assembles `releases/<package-version>/` only from a clean source checkout at the exact matching `v<package-version>` tag with current verified build output. It does not create the tag or deploy anything. `--release --deliver-wick /absolute/destination` copies that verified archive to an offline consumer.

The manifest records the source commit and tag. Retain immutable archives, verify their hashes before reuse, and never replace a published version's files. The archive publication commit is separate from its source tag so the manifest can identify source without referring to itself.

Exact `/releases/<version>/primer.js` URLs and compatible `/channels/0.3/primer.js` loaders are release routes, not outputs created by the default development build. `release-channels.json` maps a channel to a complete archived stable release, for example `{"0.3":"0.3.0"}`. Updating that mapping after verification is a deliberate edit followed by a site build; there is no automatic promotion step. A channel must not independently float runtime and CSS. Before 1.0, it follows only its minor line. Prereleases stay outside stable channels.

After release publication, channel loaders revalidate and immutable release files use long-lived caching. Roll back a channel to a retained complete release, then reload consumers. Keep newer archives available for pinned users. Verify actual response types, cross-origin loading, and browser/CDN cache headers on the target host; local build success does not establish deployed behavior. See [deployment](deployment.md).

## Verification limits

Browser smoke checks exercise hosted readiness and failures, duplicate registration, local loading, and an offline sandbox. Public declarations are checked without consumer-installed Lit. These are delivery checks, not certification of the future select, Fable adoption, screen-reader behavior, or every macOS webview. Record actual browser versions and any installed-app checks with the implementation result.
