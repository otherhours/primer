# Accessibility

Primer aims for WCAG AA contrast on the color roles it publishes. Automated tests enforce 4.5:1 for readable text and status colors on canvas, surface, and raised backgrounds; 4.5:1 for white text on `accentFill`, `accentFillHover`, and `dangerFill`; and 3:1 for `border` and `focus` against those surfaces.

The type stylesheet sets a visible focus outline and drops animation under reduced motion. It does not build controls, and its selectors do not enter a component's shadow root. Primer owns the semantics, interaction, focus behavior, and internal styling of each shipped Web Component. Apps supply meaningful content and labels through the documented API and own the accessibility of their page composition and application controls.

The initial `primer-badge` is a noninteractive status label. Its text conveys the status; color is supplementary. It does not announce itself as a live region or receive keyboard focus. See [elements](elements.md) for its supported variants. The future select's keyboard and form behavior is planned work, not a guarantee supplied by the badge milestone.

Color does not carry status alone. Terminal messages include a status word and symbol. Non-TTY output is plain unless deliberately forced.

These checks are a foundation, not an accessibility certification. Verify shipped elements in their actual context as well as app-owned components: keyboard workflows, content order, zoom, screen-reader output, and touch targets remain part of product acceptance.
