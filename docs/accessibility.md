# Accessibility

Inkline aims for WCAG AA contrast in its intended color combinations. Automated tests enforce 4.5:1 for readable text/status roles on canvas, surface, and raised backgrounds; 4.5:1 for primary and danger button labels; and 3:1 for control boundaries and focus indicators. User palette edits must pass these checks before adoption.

Components include visible focus, visible labels, associated help/errors, native disabled states, keyboard-operable tabs, native dialog focus containment, and focus return. Tables use captions and header scopes. Progress uses a native, labeled element. Reduced-motion and forced-colors styles are supplied. Coarse pointer controls expand to at least 44px tall.

Color never carries status alone. Terminal messages include a status word and symbol. Non-TTY output is plain unless deliberately forced. Web live announcements are reserved for changes rather than static examples.

These checks are a foundation, not an accessibility certification. Apps must verify full keyboard workflows, content order, zoom/reflow, screen-reader output, touch targets, custom components, and the user's terminal configuration. The catalog should remain readable at narrow widths; data tables and code/terminal blocks may scroll within their own containers.
