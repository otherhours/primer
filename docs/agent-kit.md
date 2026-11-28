# Use Primer in another app

The goal is for an agent in a fresh project to build a recognizable Primer workspace, inbox or reading page using local files. The kit includes the design standard, three illustrated recipes, a copyable screen for each recipe, the control stylesheet those screens use, a skill, the public token contract with resolved values, web foundations, Geist and its license, and a standalone checker. The app owns its content and behavior. It copies the screen and links the control stylesheet instead of inventing spacing or controls.

## Adopt a snapshot

[Download the kit from this catalog build](../../design/primer-design.zip). In the target app's root, extract the ZIP into your project's skill directory. The archive contains one folder named `primer-design`.

```sh
mkdir -p .agents/skills
unzip primer-design.zip -d .agents/skills
node .agents/skills/primer-design/check.mjs --verify
```

Commit the extracted folder with the app to pin it for offline use. Add this line to the app's `AGENTS.md`, or to the instruction file your editor reads.

> For interface work, read .agents/skills/primer-design/SKILL.md. Copy the recipe's screen specimen, keep its control classes, and compare the rendered screen with its desktop and phone references.

Try “Build a news inbox and article view using this project's design standard.” A tool that only reads Markdown can start directly at `.agents/skills/primer-design/DESIGN.md`. Search `contract.json` for an exact token or control. Example HTML and Fable source are optional references outside the kit.

## Use the web foundations

Copy or serve the kit's `tokens.css`, `styles/type.css` and `assets/fonts/` in the same relative arrangement. Load the two stylesheets in that order. Set `data-primer-theme="system"` on the document root and the `primer` class on the app. Keep the font notice with the font. An existing app can map its semantic variables to these roles incrementally.

Run the checker on the paths that actually contain the app's styles and components. For example, from an app with a `src` directory, run the following.

```sh
node .agents/skills/primer-design/check.mjs --verify ./src
```

Verification checks the snapshot's files against its lock. The source scan checks names and deprecated usage, and reports literal colors and sizes. Complete the visual and interaction checks in the selected recipe.

## What the Fieldpost trial taught us

Fieldpost was a one-time test of the kit. A fresh project used the extracted files and a one-line instruction to build a news inbox and an article view. [Browse the original source at the trial revision](https://gitlab.com/hyugin/primer/-/tree/ffcf5e26b4da8579f66a5dc1299bee340da3acb0/examples/news-reader).

The first pass showed that the instructions left room to choose the native desktop layout for a wide browser window. The [design standard](design-standard.md) now specifies the web workspace roles for browsers at every width.

The revised inbox used a 272px sidebar. Its article had a 660px reading column on desktop and a 350px column on a 390px phone. On the phone, the title wrapped below the artwork without horizontal scrolling. The trial also checked search recovery, saved stories and keyboard focus when returning to the list.

![Fieldpost trial showing the desktop inbox and a phone article](design-screens/fieldpost-trial.jpg)

## Make or upgrade a kit

From Primer, run `npm run design:pack`. The command writes a ZIP in `work/design-packs/`. Its filename contains the SHA-256 of the enclosed `primer.lock.json`. The lock records the Primer version and an individual hash for every payload file. Two builds from identical inputs produce the same archive. Each catalog build also offers its snapshot at a convenient download URL. Retain the copy used by an app for future reproduction.

Each catalog build also publishes the current lock at [design/current.json](../../design/current.json), beside the zip. From an adopted kit, compare without replacing anything:

```sh
node .agents/skills/primer-design/check.mjs --upstream
```

The default status address is `https://primer-opal.vercel.app/design/current.json`. A matching revision leaves the local kit in place. A different revision names the waiting Primer version and every file whose hash changed, then stops. The command does not download the zip or edit the kit. If the status cannot be read, the check says so and the local kit remains the one in use.

For an upgrade, extract the new ZIP into an empty directory, compare the two locks and guides, replace only the adopted kit directory, and verify it against the app. Review affected views before committing. A kit upgrade and a product-wide redesign are independent decisions.

Maintain the standard and recipes in `docs/`, Fable reference images in `docs/design-screens/`, tokens in `tokens/`, and component guidance in `specs/`. Record the reference revision, fixture, viewport and visual decision when replacing an image. Build and exercise a fresh consumer when the guidance changes.
