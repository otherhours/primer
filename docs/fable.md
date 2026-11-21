# Fable reference

Fable's selected visual direction now informs Primer's default foundations. Applications continue to own their implementations, state, and appearance preferences. This extraction changes Primer; it does not install Primer in Fable.

See [Fable-derived foundations](fable-foundations.md) for the pinned source revision, winning runtime mappings, actual values, and intentional contrast adjustments. The older [desktop reference audit](desktop-reference-audit.md) records a different, dated standalone application and must not be used as the current implementation map.

## Selected recipes

- Geist interface text, independent long-form reading preferences, and neutral paper surfaces in both appearances.
- A stable labeled sidebar with 272px desktop width and a focus-managed drawer at 860px and below. Preserve the active destination, content, and focus across layout changes.
- Quiet selection and separate content layers, with orange emphasis inherited from Fable's preferences rather than the Dovli presets' accent values.
- Compact folio: 112px desktop artwork beside the heading; 68×40px phone artwork before the full-width title; a 660px prose measure and compact disclosed properties.
- [How Fable uses icon motion](icon-motion.md#how-fable-uses-icon-motion): fixed navigation and library-backed Lottie timelines, activation, replay, fallback, and reduced-motion handling.

The application sources live under apps/client/src and packages/dovli-theme in the Tally repository. Fixed navigation artwork is under packages/icons/src/animations; object/custom timelines are under its library directory. Fable also owns its [sidebar and board study](https://tally-demo-hyugin1.vercel.app/studies/sidebar-board/index.html); it remains separate from Primer's guidance specimens.

## Application responsibilities

Routing, saved icon identifiers, icon picker, object colors, editor behavior, persistence, validation, and selected-item state stay in Fable. Another application should borrow the portable decisions rather than Fable's product-specific navigation groups or object model. Apply the [component guidance](component-guidance.md) and [design review](design-review.md) to its actual controls.
