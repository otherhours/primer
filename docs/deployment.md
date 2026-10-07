# GitHub Pages deployment

The workflow in `.github/workflows/pages.yml` publishes the documentation after a push to `main`, or a manual **Actions → Publish Primer docs → Run workflow** run.

## Initial setup

1. Ensure this repository is eligible for GitHub Pages. Public repositories support Pages on GitHub Free; private repositories require a supported paid plan.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
3. Commit the documentation source, build scripts, `package.json`, `package-lock.json`, and workflow together, then push to `main`.
4. Inspect the **Publish Primer docs** run. Its deployment job reports the published URL.

The workflow uses the built-in GitHub token. No personal token or deployment secret is required. Environment protection rules on `github-pages` can require approval before publication.

## Build and deployment flow

The build job installs dependencies with `npm ci`, checks generated-token freshness and Node/Python adapters, and builds Astro/Starlight. GitHub's `configure-pages` action supplies the actual origin and base path through `PRIMER_SITE_URL` and `PRIMER_SITE_BASE`, supporting project sites and custom domains. The build verifies local links and asset paths before uploading `site/`.

The deployment job depends on that build, grants only Pages and OIDC write permissions, and publishes the uploaded artifact. Builds use hosted Ubuntu runners. An active deployment finishes before the next starts.

For local validation:

```sh
npm run verify
python3 -m unittest discover -s tests -p 'test_*.py'
PRIMER_SITE_URL=https://hyugin.github.io PRIMER_SITE_BASE=/primer/ npm run pages
PRIMER_SITE_BASE=/primer/ npm run docs:preview
```

The expected default URL for the current repository is `https://hyugin.github.io/primer/`. A local build does not deploy anything.

## Current activation status

On October 7, 2026, GitHub resolved the former `hyugin/inkline` remote to `hyugin/primer`. The repository is private and Pages is disabled. The Pages API rejected enablement with HTTP 422: the current plan does not support Pages for this repository. A supported plan or a user-approved visibility change is required before activation. Repository visibility has not been changed.

The workflow is prepared locally. No push or hosted deployment has been performed or verified.

[GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
