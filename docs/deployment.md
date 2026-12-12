# Deploy the Primer catalog

GitLab Pages serves the [catalog](https://otherhours.gitlab.io/primer/), [React registry](/r/registry.json), [Web Component registry](/r/web/registry.json), [design kit](/design/primer-design.zip) and [kit manifest](/design/current.json). The project URL uses HTTPS and the `/primer/` project path. Leave the unique domain option off for this address.

## Deployment paths

The `checks` job builds `site/` once. The browser and independent registry jobs test that artifact. Publication also requires the security job. The Pages deployment and registry share the same artifact, with no separate upload credentials.

| Trigger | Result |
| --- | --- |
| Feature branch or merge request | Test the project path and retain the `checks` artifact for one week. No publication. |
| Protected default-branch push | A maintainer can start `deploy-pages` after review. The job replaces the production catalog. The dependent `registry-live` job tests the public URL. |
| Protected stable version tag | A maintainer can start `publish-release` to publish release downloads without changing the Pages site. |

To preview a merge request, download the `checks` artifact, serve the contents of `site/` under `/primer/` and open that path in the browser. The registry index and component documentation metadata keep the canonical URL to keep snapshot hashes stable.

## Public access and verification

The project and its Pages website have separate access settings. Use **Settings → General → Visibility, project features, permissions → Pages** and choose the option that lets signed-out visitors browse the website. This applies to every active Pages deployment. Review the deployments under **Deploy → Pages** before enabling public access. For the initial migration, verify the new deployment has replaced any older private content first.

A successful `registry-live` job verifies both manifests, the registry items, directly served Web Component files, design kit and both starter archives against the build. It installs `@primer-web` into a clean JavaScript project. It runs the shadcn CLI using the downloaded configuration and builds a clean consumer with plain CSS and Tailwind v4. A sign-in redirect fails this check. If access changes while the first check runs, retry that job after the site is public. To repeat from a matching build, run the following commands.

```sh
npm ci
PRIMER_SITE_URL=https://otherhours.gitlab.io PRIMER_SITE_BASE=/primer/ npm run site:build
PRIMER_REGISTRY_SITE=https://otherhours.gitlab.io/primer/ npm run registry:smoke
```

Existing Cloudflare URLs can keep serving the previous snapshot during migration. Change the `@primer` registry URL in each consumer and use the new kit manifest for future comparisons. The GitLab pipeline no longer needs a Cloudflare token. Keep the previous site available until references have migrated. To roll back the Pages site, redeploy a known good GitLab Pages artifact or revert the change through a reviewed merge request.

## Registry releases

Run `npm run registry:build` for a local snapshot. The revision combines the package version with a digest of the generated index and item hashes. Unfrozen development snapshots last only for their build.

1. Set a stable package version, regenerate the foundations, review the changelog and run `npm run release:check`. The first release establishes the baseline.
2. Run `npm run registry:freeze` and commit both snapshots under `registry/releases/` and `registry/web-releases/` before tagging. Never change a frozen revision. The next catalog build checks and serves that directory alongside the current output.
3. After review, tag the released commit with a protected `vMAJOR.MINOR.PATCH` tag matching the package version. Configure protection for `v*` under the project's tag settings. Do not move a published tag.
4. Run the manual `publish-release` job in the tag pipeline. Check [GitLab Releases](https://gitlab.com/otherhours/primer/-/releases). The job verifies the frozen revision and design kit, uploads `primer-design.zip`, `current.json`, `primer-registry.zip` and `SHA256SUMS` to the Generic Package Registry and attaches them to the release. The GitLab job token is used only during publication. A retry rejects conflicting files.

The registry ZIP contains both `r/<revision>/` and `r/web/<web-revision>/`. Read each namespace's own manifest before pinning. Pin the namespace itself to a frozen revision so nested dependencies use the same version. See [upgrade and rollback guidance](react.md).

## Local review

Run `npm ci`, `npm run verify`, `python3 -m unittest discover -s tests -p 'test_*.py'` and `npm run site:build`. Then run `npm run site:preview`. For subdirectory testing, set `PRIMER_SITE_URL` to the origin and `PRIMER_SITE_BASE` to the path for both build and preview. The site build prefixes the manifesto redirects and verifies the generated links.
