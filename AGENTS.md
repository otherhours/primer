# Working on Primer

Primer supplies shared tokens, typography, terminal text adapters, and component specs. Applications own component implementations, behavior, and layouts.

Levels of freedom are Standard, Composition, and Extension. An extension changes Primer's spec or tokens first. A composition rebuilt three times becomes a pattern. See `docs/token-procedures.md`.

For Tally or Notami, read `skills/primer-tally/SKILL.md` or `skills/primer-notami/SKILL.md`. Both apps keep their own themes; treat work on them as reference work unless the user asks to adopt Primer in that app.

For design work or use of the imported Brad Frost skills, read `skills/primer-design/SKILL.md` first for Primer's sources, scope, and review conventions. Read the selected upstream skill and its relevant supporting files when that workflow is needed. The imported files are reference material until their skill is invoked; importing them does not authorize running their setup or changing account settings.

Maintain canonical guides in `docs/`, not generated `catalog/src/content/docs/guides/`. Maintain tokens in `tokens/*.yaml`, not generated `dist/` files. Follow the validation instructions in `docs/contributing.md` for the changes made.
