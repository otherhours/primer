# Use Primer in another app

The goal is for an agent in a fresh project to build a recognizable Primer workspace, inbox or reading page using local files. The kit includes the design standard, three illustrated recipes, a skill, public token contract, web foundations, Geist and its license, and a standalone token checker. The app owns its implementation.

## Adopt a snapshot

[Download the kit from this catalog build](../../design/primer-design.zip). In the target app's root, extract the ZIP into your project's skill directory. The archive contains one folder named `primer-design`.

```sh
mkdir -p .agents/skills
unzip primer-design.zip -d .agents/skills
node .agents/skills/primer-design/check.mjs --verify
```

Commit the extracted folder with the app to pin it for offline use. Add this line to the app's `AGENTS.md`, or to the instruction file your editor reads.

> For interface work, read .agents/skills/primer-design/SKILL.md. Choose the relevant recipe and compare the rendered screen with its desktop and phone references.

Try “Build a news inbox and article view using this project's design standard.” A tool that only reads Markdown can start directly at `.agents/skills/primer-design/DESIGN.md`. Search `contract.json` for an exact token or control. Example HTML, framework adapters and Fable source are optional references outside the kit.

## Use the web foundations

Copy or serve the kit's `tokens.css`, `styles/type.css` and `assets/fonts/` in the same relative arrangement. Load the two stylesheets in that order. Set `data-primer-theme="system"` on the document root and the `primer` class on the app. Keep the font notice with the font. An existing app can map its semantic variables to these roles incrementally.

Run the checker on the paths that actually contain the app's styles and components. For example, from an app with a `src` directory, run the following.

```sh
node .agents/skills/primer-design/check.mjs --verify ./src
```

Verification checks the snapshot's files against its lock. The source scan checks names and deprecated usage, and reports literal colors and sizes. Complete the visual and interaction checks in the selected recipe.

## Fresh-project trial

[Open Fieldpost](../../examples/news-reader/index.html) to try a news inbox and article reader built by a fresh agent. Its design inputs were the extracted kit and a one-line project instruction. Eight sample stories, search, section filtering and local bookmarks exercise two connected views. The app uses ordinary HTML, CSS and JavaScript. The catalog copy resolves its two foundation stylesheets from the catalog.

The trial exposed an ambiguous choice between the native desktop profile and the web workspace. The standard now identifies the web shell roles explicitly. The reviewed example uses the 272px web sidebar and its theme-specific gap. A desktop browser check found a 660px reading column. At a 390px phone width, the same article had a 350px reading column, a full-width title below the artwork, and no horizontal overflow. Search recovery, bookmarking and keyboard focus on return were exercised in the running app.

![Fieldpost trial showing the desktop inbox and a phone article](design-screens/fieldpost-trial.jpg)

## Make or upgrade a kit

From Primer, run `npm run design:pack`. The command writes a ZIP in `work/design-packs/`. Its filename contains the SHA-256 of the enclosed `primer.lock.json`. The lock records the Primer version and an individual hash for every payload file. Two builds from identical inputs produce the same archive. Each catalog build also offers its snapshot at a convenient download URL. Retain the copy used by an app for future reproduction.

For an upgrade, extract the new ZIP into an empty directory, compare the two locks and guides, replace only the adopted kit directory, and verify it against the app. Review affected views before committing. A kit upgrade and a product-wide redesign are independent decisions.

Maintain the standard and recipes in `docs/`, Fable reference images in `docs/design-screens/`, tokens in `tokens/`, and component guidance in `specs/`. Record the reference revision, fixture, viewport and visual decision when replacing an image. Build and exercise a fresh consumer when the guidance changes.
