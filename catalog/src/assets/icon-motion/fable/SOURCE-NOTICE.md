# Fable motion reference assets

Source repository: https://gitlab.com/hyugin/tally
Inspected revision: 466f02cc003231be81c289f1a2bcf22cf4f0babb

The JSON files are exact copies of the pinned application assets. manifest.json
records paths, hashes, playback endpoints and resting frames. The fixed-navigation
SVG previews were rendered from those timelines at frame 89 with lottie-web 5.13.0.
The library examples reuse ../document.json, ../star.json and their existing previews.

Fixed navigation: packages/icons/src/animations/calendar.json and settings.json.
The application's source notice says these bundled Lottie files were extracted on
2026-11-14 from publicly served Cloud asset modules. The inspected modules contained
no license metadata; no license is inferred here. Upstream artwork and animation
remain attributable to their respective owners.
Calendar source: https://app.blinko.space/assets/calendar-BqjjSHfD-r3.js
Settings source: https://app.blinko.space/assets/settings-DoBi3VsZ-r3.js
Original source notice:
https://gitlab.com/hyugin/tally/-/blob/466f02cc003231be81c289f1a2bcf22cf4f0babb/packages/icons/src/animations/README.md

Library artwork: LottieFiles Generative Icons, MIT license, upstream revision
1cc0ad00af2cad7ca109cbafa621a7693f0654f7. The matching application files are
packages/icons/src/animations/library/document.json and star.json. See LIBRARY-LICENSE
and ../LICENSE. The catalog's lottie-web MIT notice is in ../LOTTIE-LICENSE.txt.

These are private catalog specimens. Their resting previews stand in for Fable's
own static fallback glyphs; the catalog does not import Fable's components.
