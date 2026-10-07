# Accessibility

<<<<<<< Updated upstream
Primer aims for WCAG AA contrast on the color roles it publishes. Automated tests enforce 4.5:1 for readable text and status colors on canvas, surface, and raised backgrounds; 4.5:1 for white text on `accentFill`, `accentFillHover`, and `dangerFill`; and 3:1 for `border` and `focus` against those surfaces.
=======
Primer aims for WCAG AA contrast in its intended color combinations. Automated tests enforce 4.5:1 for readable text/status roles on canvas, surface, and raised backgrounds; 4.5:1 for primary and danger button labels; and 3:1 for control boundaries and focus indicators. User palette edits must pass these checks before adoption.
>>>>>>> Stashed changes

The type stylesheet sets a visible focus outline and drops animation under reduced motion. It does not build controls. The app owns labels, keyboard behavior, names, and contrast of anything it paints with these tokens.

Color does not carry status alone. Terminal messages include a status word and symbol. Non-TTY output is plain unless deliberately forced.

These checks are a foundation, not an accessibility certification. Apps must verify keyboard workflows, content order, zoom, screen-reader output, and touch targets for the components they write.
