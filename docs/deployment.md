# GitLab Pages deployment

`.gitlab-ci.yml` publishes the documentation after a push to the default branch, or a manual **Build > Pipelines > New pipeline** run on that branch. The `pages` job runs only after `checks` succeeds.

## One-time setup

1. Enable the existing unlocked project runner for `hyugin/primer` under **Settings > CI/CD > Runners**, and give it the `macos` tag. This is the same shell runner used by `hyugin/tally`. Turn off instance runners for this project if all jobs should stay on your Mac.
2. Install `mise` on that Mac: `brew install mise`. CI trusts this checkout's `mise.toml` and installs Node 24 and Python 3.12 with `mise install node python`.
3. In **Deploy > Pages**, turn off **Use unique domain** so the site is served at `https://hyugin.gitlab.io/primer/`, matching the configured `/primer/` base. If Pages settings only appear after the first successful pipeline, change this setting then. Repository files cannot change this project setting.
4. Protect the default branch and require **Pipelines must succeed** before merging if you want that gate. Repository files cannot configure those project settings.

The runner uploads the `site/` artifact using its built-in job credentials, and GitLab publishes it through `pages.publish: site`. No personal token or deployment secret is required.

## Build and deployment flow

Both jobs install lockfile dependencies with `npm ci` through `mise exec node python`. `checks` runs token freshness, Node and Python adapters, the documentation build, and the terminal example. `pages` repeats those checks, builds Astro/Starlight with `PRIMER_SITE_URL=https://hyugin.gitlab.io` and `PRIMER_SITE_BASE=/primer/`, verifies local links and asset paths, and publishes `site/` directly.

GitLab Pages serves that artifact at `https://hyugin.gitlab.io/primer/`. An in-flight `pages` job is not interruptible. Tag pushes do not launch this CI.

For a unique domain or custom domain served at `/`, set the Pages job's `PRIMER_SITE_URL` to that domain's origin and `PRIMER_SITE_BASE` to `/` instead.

For local validation:

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
PRIMER_SITE_URL=https://hyugin.gitlab.io PRIMER_SITE_BASE=/primer/ npm run pages
PRIMER_SITE_BASE=/primer/ npm run docs:preview
```

A local build does not deploy anything.

[GitLab Pages](https://docs.gitlab.com/user/project/pages/)
