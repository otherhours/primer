# Working on Primer

Primer supplies shared tokens, typography, terminal text adapters, component specs, and an initial Web Component runtime. Primer owns each shipped element's markup, appearance, interaction, and public API. Applications own data, persistence, business validation, and page composition. See `docs/elements.md` for the implemented component and delivery boundary; `docs/web-component-plan.md` describes later work.

Online consumers use a hosted browser bundle; Wick copies the matching immutable release for local, offline use. Do not introduce npm publishing or a consumer dependency on Primer's source checkout. Existing foundation and terminal entry points remain supported. Catalog specimens and prototypes are not component APIs.

Levels of freedom are Standard, Composition, and Extension. An extension changes Primer's spec or tokens first. A composition rebuilt three times becomes a pattern. See `docs/token-procedures.md`.

For Tally or Notami, read `skills/primer-tally/SKILL.md` or `skills/primer-notami/SKILL.md`. Both apps keep their own themes; treat work on them as reference work unless the user asks to adopt Primer in that app.

For design work or use of the imported Brad Frost skills, read `skills/primer-design/SKILL.md` first for Primer's sources, scope, and review conventions. Read the selected upstream skill and its relevant supporting files when that workflow is needed. The imported files are reference material until their skill is invoked; importing them does not authorize running their setup or changing account settings.

Maintain canonical guides in `docs/`, not generated `catalog/src/content/docs/guides/`. Maintain tokens in `tokens/*.yaml`, not generated `dist/` files. Follow the validation instructions in `docs/contributing.md` for the changes made.
