# Accessibility

Primer's published foreground/fill pairs retain 4.5:1 contrast for readable text and action labels, and 3:1 for necessary boundaries and focus indicators. Guarantees cover the declared canvas, content, shell, selection, and alternate-accent pairs in both themes. Decorative separators are not control boundaries.

Applications own the accessibility of their controls and composition. [Component guidance](component-guidance.md) specifies native semantics, visible labels, keyboard and touch access, focus management, associated errors, and status announcements. An example is not certification of a consumer.

A 20px icon is artwork, not a touch target. Keep touch targets at least 44px, with visible focus and equivalent routes for secondary actions. Do not use color alone for current location or status.

The [icon recipe](icon-motion.md) makes artwork decorative, preserves a static fallback, and responds to reduced motion before loading and during playback. Native activation covers pointer, touch, Enter, and Space. Hover and focus do not trigger animation.

The type stylesheet provides focus and reduced-motion foundations. Those selectors do not reach shadow roots. A badge is noninteractive status text with no tab stop and no automatic live announcement. The application supplies the label and any live region. See `specs/badge.yaml`.

Terminal output keeps meaningful words alongside the symbols in `tokens/primer.yaml`. The application provides a plain-text fallback. Real application acceptance still includes keyboard workflows, content order, zoom, screen-reader output, touch and failure handling.
