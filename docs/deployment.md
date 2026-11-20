# Vercel deployment

Primer is a static Astro/Starlight site hosted by the **Primer** project in the **Hyugin** Vercel account:

- [Documentation](https://primer-opal.vercel.app/)

The documentation lives at `/`. No server adapter, database, or deployment secret is needed by the application.

The initial Web Component build also stages a development distribution at `/development/current/`. This is a build route, not a claim that the current production deployment contains it. Tagged archives and compatible channel loaders are assembled separately; the default build does not create a stable channel. See [elements and delivery](elements.md) for the badge API, loader readiness, release checks, and local Wick copies. No npm publishing is involved.

## Project configuration

`vercel.json` is the checked-in hosting configuration. Keep the Vercel project's Root Directory at the repository root, even though the Astro source is in `catalog/`.

| Setting | Value |
| --- | --- |
| Framework | Astro |
| Install command | `npm ci` |
| Build command | `npm run site:build` |
| Output directory | `site` |
| Node | 24.x |
| Hosting base | `/` |

The complete build generates tokens and components, copies canonical guides and release assets, builds Astro and Pagefind, and checks local links.

`PRIMER_SITE_URL` overrides the canonical origin. On Vercel, the build otherwise uses `VERCEL_PROJECT_PRODUCTION_URL` for production or `VERCEL_URL` for previews. Local builds default to the existing production origin, `https://primer-opal.vercel.app`, so CLI deployments generate correct canonical links. Keep `PRIMER_SITE_BASE=/` for this deployment; subdirectory builds remain available for other static hosts.

## Automatic deployments after merging

The Vercel project is connected to the GitLab repository `hyugin/primer`, with `main` as its production branch. A push or merged MR on `main` starts a production build and updates [the documentation URL](https://primer-opal.vercel.app/) after the build succeeds. Other branches receive preview deployments. Share the stable documentation URL for an address that follows future deployments; a deployment's unique URL always retains that particular build.

The GitLab integration sends push events to Vercel. Keep the repository connection and its GitLab webhook enabled, the production branch set to `main`, and automatic domain assignment enabled. Keep Vercel's system environment variables exposed: exported source snapshots use `VERCEL_GIT_COMMIT_SHA` to record the development distribution's source commit when `.git` is unavailable. These snapshots keep `development: true` and `dirty: null`, because the exported source cannot be inspected for local changes. Immutable releases still require a real clean checkout and its exact version tag.

After merging, check that the Vercel production deployment is **Ready**, corresponds to the new `main` commit, and owns the documentation domain. A failed build leaves the last successful site live. Check the build log and fix the failure before considering that merge published.

Automatic deployments run independently of GitLab's checks; the Git connection alone does not make a production deployment wait for GitLab CI. Protect `main` and require successful pipelines before merging if that gate is desired.

## Manual deployment fallback

The local CLI remains available for an explicitly requested deployment. From a verified checkout of the intended commit:

```sh
npm run site:deploy
```

This builds and verifies the complete site, packages `site/` as Vercel Build Output API v3 static files, and deploys to the existing `hyugin1/primer` project. Only the verified site files are uploaded. Application source, uncommitted repository material outside the build, and environment files stay outside the deployment package. The command updates the production URL when Vercel reports the deployment ready.

The Vercel CLI is a separate installed tool, not a runtime dependency of Primer. It uses the local authenticated account and the explicit `--scope hyugin1 --project primer` target. No production environment download is required to publish the prebuilt site.

On a new machine, authenticate the CLI and link the existing project before deploying:

```sh
vercel login
vercel link --project primer --scope hyugin1 --yes
npm run site:deploy
```

Local `.vercel/` linkage and environment files are ignored. `scripts/vercel-output.mjs` replaces the previous deployment package only after the complete static build has been copied successfully. It writes no credentials.

The former manifesto addresses are permanent redirects to their new home on `hyugin.com`. The exact-path redirects in `vercel.json` also generate Astro's static redirect pages and the prebuilt package's HTTP routing rules, so both deployment workflows preserve old bookmarks.

## GitLab's role

`.gitlab-ci.yml` retains the `checks` job for pushes and merge requests without a runner tag requirement. The shell runner must accept untagged jobs and provide `mise`. The job installs the lockfile dependencies with Node 24 and Python 3.12 through `mise.toml`, checks generated tokens and Node/Python adapters, builds the complete site, and runs the terminal example.

The GitLab Pages deployment job, `/primer/` hosting defaults, and Pages-specific script have been removed. Push those changes to stop the old pipeline publishing Pages. A previously published Pages deployment is separate remote state: remove it in **Deploy > Pages** after verifying the Vercel URL. The repository's GitLab origin and validation pipeline remain useful independently of hosting.

## Validate locally

```sh
npm run build:elements
npm run build:distribution
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
PRIMER_SITE_URL=https://primer-opal.vercel.app npm run site:build
npm run site:preview
```

Review the documentation, mobile navigation, and light and dark themes. Check Pagefind against the production build. A local build or preview does not publish anything.

See [Vercel's Astro guide](https://vercel.com/docs/frameworks/frontend/astro), [project configuration](https://vercel.com/docs/project-configuration/vercel-json), and [GitLab integration](https://vercel.com/docs/git/vercel-for-gitlab).
