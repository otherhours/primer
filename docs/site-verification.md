# Site verification

After changes to the catalog or guides, run `npm run site:build` and `npm run site:preview`. The build checks local links; use the preview to check the actual rendered pages and interactions.

Review the overview, a foundation explorer, a guide, and the element examples in light and dark themes at desktop and mobile widths. Check the theme selector, navigation, search, links, keyboard focus, sidebar open/close and Escape behavior, and an alternate accent where applicable. Check that long content wraps without horizontal overflow. For delivery changes also follow [elements and delivery](elements.md) and its browser checks.

Record the build, browser, viewport, theme, and results when reporting a review. A local preview does not prove a deployed site has been updated; review a deployment separately after publication.

The browser suite also exercises the catalog interaction and icon specimens. Check all six authored resting poses, rapid replay, keyboard/touch activation, delayed and failed assets/player, reduced motion, menu/dialog focus, folio reflow, and actual touch targets. The Node suite covers renderer-error fallback and stale loading cleanup.
