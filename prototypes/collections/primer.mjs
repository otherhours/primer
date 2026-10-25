// Canonical Primer studies. Rebuild with npm run prototypes.
export default {
  "project": "Primer",
  "source": "packages/brand/",
  "tags": [
    "foundations",
    "brand",
    "typography"
  ],
  "studies": [
    {
      "id": "brand-assets",
      "group": "Primer · Visual studies",
      "name": "Shared brand assets",
      "note": "Primer, Tally, Wick, and Hyugin marks.",
      "url": "packages/brand/index.html",
      "lifecycle": "reference",
      "source": "packages/brand/src/printing-block.mjs",
      "kind": "reference"
    },
    {
      "id": "type-example",
      "group": "Primer · Visual studies",
      "name": "Type specimen",
      "note": "Standalone typography in light and dark.",
      "url": "examples/basic-app.html",
      "lifecycle": "reference",
      "source": "examples/basic-app.html",
      "kind": "reference"
    },
    {
      "id": "primer-logo-comparison",
      "group": "Primer · Visual studies",
      "name": "Primer · Printing-plate comparison",
      "note": "Three ways to flatten the original carved motif, compared at icon sizes.",
      "kind": "mockup",
      "lifecycle": "reference",
      "url": "assets/brand/explorations/primer-logo-explorations-2026-10-18/flat-original/comparison.png",
      "source": "assets/brand/explorations/primer-logo-explorations-2026-10-18/flat-original/build.mjs",
      "tags": [
        "logo",
        "image",
        "printing plate"
      ]
    }
  ],
  "questions": {
    "Primer · Visual studies": {
      "question": "How should the shared identity appear?",
      "try": "Inspect marks and typography at different sizes. These are visual references rather than task flows.",
      "limit": "Brand explorations and specimens; inclusion does not imply an approved product direction."
    }
  }
};
