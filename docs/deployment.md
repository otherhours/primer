# Deploy the Primer catalog

GitHub Pages serves the [catalog](https://otherhours.github.io/primer/), [React registry](/r/registry.json), [Web Component registry](/r/web/registry.json), [design kit](/design/primer-design.zip) and [kit manifest](/design/current.json). The project URL uses HTTPS and the `/primer/` project path.

## Deployment paths

The `checks` job in `.github/workflows/verify.yml` builds `site/` once and uploads it as the `primer-site` artifact. The browser and independent registry jobs test that artifact. Publication also requires the security job. The Pages deployment and registry share the same artifact, with no separate upload credentials.

| Trigger | Result |
| --- | --- |
| Pull request | Build and verify under `/primer/`, run dependency audit, registry smoke, and browser tests. No publication. |
| Push to `main` or `workflow_dispatch` | After all checks pass, `deploy-pages` publishes `site/` to GitHub Pages and `verify-live` smoke-tests the public URL. |

To preview a pull request, download the `primer-site` artifact from the workflow run, serve the contents of `site/` under `/primer/` and open that path in the browser. The registry index and component documentation metadata keep the canonical URL to keep snapshot hashes stable.

## Public access and verification

Enable GitHub Pages under **Settings → Pages** and select **GitHub Actions** as the build source. The `deploy-pages` job uses the `github-pages` environment with `pages: write` and `id-token: write` permissions.

A successful `verify-live` job verifies both manifests, the registry items, directly served Web Component files, design kit and both starter archives against the build. It installs `@primer-web` into a clean JavaScript project. It runs the shadcn CLI using the downloaded configuration and builds a clean consumer with plain CSS and Tailwind v4. A redirect or missing file fails this check. To repeat from a matching build, run the following commands.

```sh
npm ci
PRIMER_SITE_URL=https://otherhours.github.io PRIMER_SITE_BASE=/primer/ npm run site:build
PRIMER_REGISTRY_SITE=https://otherhours.github.io/primer/ npm run registry:smoke
```

Previous GitLab Pages or Cloudflare URLs are no longer updated by CI. Change the `@primer` and `@primer-web` registry URLs in each consumer to `https://otherhours.github.io/primer/` and use the new kit manifest for future comparisons. GitHub Pages does not process `_redirects`; the legacy manifesto redirect file remains in the build only for compatibility checks. To roll back the Pages site, re-run a known good workflow run on `main` or revert the change through a reviewed pull request.

## Registry releases

Run `npm run registry:build` for a local snapshot. The revision combines the package version with a digest of the generated index and item hashes. Unfrozen development snapshots last only for their build.

1. Set a stable package version, regenerate the foundations, review the changelog and run `npm run release:check`. The first release establishes the baseline.
2. Run `npm run registry:freeze` and commit both snapshots under `registry/releases/` and `registry/web-releases/` before tagging. Never change a frozen revision. The next catalog build checks and serves that directory alongside the current output.
3. After review, tag the released commit with a protected `vMAJOR.MINOR.PATCH` tag matching the package version. Do not move a published tag.
4. Keep the frozen revision directories committed in the repository so subsequent GitHub Pages builds continue serving them.

The registry ZIP contains both `r/<revision>/` and `r/web/<web-revision>/`. Read each namespace's own manifest before pinning. Pin the namespace itself to a frozen revision so nested dependencies use the same version. See [upgrade and rollback guidance](react.md).

## Local review

Run `npm ci`, `npm run verify`, `python3 -m unittest discover -s tests -p 'test_*.py'` and `npm run site:build`. Then run `npm run site:preview`. For subdirectory testing, set `PRIMER_SITE_URL` to the origin and `PRIMER_SITE_BASE` to the path for both build and preview. The site build verifies the generated links and assets.
