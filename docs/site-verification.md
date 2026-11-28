# Site verification

After changes to the catalog or guides, run `npm run site:build` and `npm run site:preview`. The build checks local links; use the preview to check the actual rendered pages and interactions.

Review the overview, a foundation explorer, a guide, and the element examples in light and dark themes at desktop and mobile widths. Check the theme selector, navigation, search, links, keyboard focus, sidebar open/close and Escape behavior, and an alternate accent where applicable. Check that long content wraps without horizontal overflow. For delivery changes also follow [elements and delivery](elements.md).

Record the build, browser, viewport, theme, and results when reporting a review. A local preview does not prove a deployed site has been updated; review a deployment separately after publication.

The Node icon-motion tests cover renderer-error fallback, stale loading cleanup, reduced-motion cancellation, and the static fallback. Keyboard, touch, and layout checks stay in the preview.
