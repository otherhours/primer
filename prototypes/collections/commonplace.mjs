// Canonical Commonplace studies. Rebuild with npm run prototypes.
export default {
  "project": "Commonplace",
  "source": "prototypes/commonplace/",
  "tags": [
    "notes",
    "knowledge",
    "writing"
  ],
  "studies": [
    {
      "id": "notes-app-study",
      "group": "Notes app · Product exploration",
      "name": "Commonplace · Daily pages",
      "note": "Daily writing, predefined buckets, contextual previews, and app influence markers. Preserved for evaluation; product value remains unproven.",
      "url": "prototypes/notes-app-study/index.html",
      "source": "prototypes/notes-app-study/source.fragment"
    },
    {
      "id": "reading-room",
      "group": "Commonplace · Reading Room",
      "name": "Commonplace · Reading Room",
      "note": "The selected reading-first direction: editable pages, a collapsible browser, connected objects, and a quiet context margin.",
      "url": "prototypes/reading-room/index.html",
      "source": "prototypes/reading-room/"
    },
    {
      "id": "commonplace-editorial",
      "group": "Commonplace · Connected knowledge",
      "name": "Commonplace · Editorial",
      "note": "Five interactive screens, a component sheet, and an original personal knowledge identity.",
      "url": "prototypes/commonplace/index.html?concept=editorial"
    },
    {
      "id": "commonplace-precision",
      "group": "Commonplace · Connected knowledge",
      "name": "Commonplace · Quiet precision",
      "note": "Five interactive screens, a component sheet, and an original personal knowledge identity.",
      "url": "prototypes/commonplace/index.html?concept=precision"
    },
    {
      "id": "commonplace-studio",
      "group": "Commonplace · Connected knowledge",
      "name": "Commonplace · Personal studio",
      "note": "Five interactive screens, a component sheet, and an original personal knowledge identity.",
      "url": "prototypes/commonplace/index.html?concept=studio"
    },
    {
      "id": "mockup-library",
      "group": "Commonplace · Concept mockups",
      "name": "Commonplace · The Library mockup",
      "note": "Three columns: object navigation, note list, and a broad editor.",
      "kind": "mockup",
      "lifecycle": "reference",
      "url": "output/imagegen/capacities-concepts/01-library.png",
      "source": "output/imagegen/capacities-concepts/prompts.txt",
      "tags": [
        "image",
        "concept",
        "Capacities",
        "Evernote",
        "Craft"
      ]
    },
    {
      "id": "mockup-reading-room",
      "group": "Commonplace · Concept mockups",
      "name": "Commonplace · The Reading Room mockup",
      "note": "A reading-first document with connected objects in a quiet margin.",
      "kind": "mockup",
      "lifecycle": "reference",
      "url": "output/imagegen/capacities-concepts/02-reading-room.png",
      "source": "output/imagegen/capacities-concepts/prompts.txt",
      "tags": [
        "image",
        "concept",
        "Capacities",
        "Evernote",
        "Craft"
      ]
    },
    {
      "id": "mockup-connected-study",
      "group": "Commonplace · Concept mockups",
      "name": "Commonplace · The Connected Study mockup",
      "note": "A dark writing workspace with tabs and a contextual object panel.",
      "kind": "mockup",
      "lifecycle": "reference",
      "url": "output/imagegen/capacities-concepts/03-connected-study.png",
      "source": "output/imagegen/capacities-concepts/prompts.txt",
      "tags": [
        "image",
        "concept",
        "Capacities",
        "Evernote",
        "Craft"
      ]
    },
    {
      "id": "acorn-identity",
      "group": "Commonplace · Identity",
      "name": "Acorn · Identity study",
      "note": "The cleaned acorn-and-nib symbol, small icons, and monochrome treatment.",
      "kind": "reference",
      "lifecycle": "reference",
      "url": "assets/brand/acorn/preview.png",
      "source": "assets/brand/acorn/build.mjs",
      "tags": [
        "logo",
        "brand",
        "acorn",
        "image"
      ]
    }
  ],
  "questions": {
    "Notes app · Product exploration": {
      "question": "Does this remove enough capture and retrieval friction to justify building another notes app?",
      "try": "Create a meeting and find it in Meetings. Save source text with its URL. Write, search, preview a linked item, and complete the same task from a note and its project. Click a colored dot to inspect its influence.",
      "limit": "Design exploration with fictional sample content, not an approved build direction. Preview edits persist in this browser when storage is available. No production editor, device sync, real web clipper, or attachment store. Product value is still unproven."
    },
    "Commonplace · Reading Room": {
      "question": "Can object-based knowledge feel as comfortable to read as a well-made page?",
      "try": "Write in the page, use Aa to adjust text and width, try Focus, open the object browser, follow a book or person, edit properties, and create or connect an object. Command/Ctrl K searches the library.",
      "limit": "Interactive local design prototype with fictional personal content. Objects, properties, relationships, preferences, and writing persist in this browser. No account, cloud sync, collaborative editor, or Capacities import. Export preserves the current object as HTML; cross-object links remain prototype links."
    },
    "Commonplace · Connected knowledge": {
      "question": "Which direction makes structured knowledge feel most inviting?",
      "try": "Compare the three directions. Open Today and Books, switch table/gallery, edit a property, inspect linked people, configure a type, and press Command/Ctrl K. The diamond opens the component sheet.",
      "limit": "Local concept prototype with fictional content and original cover placeholders. Note edits persist on this device; cloud save and connection states are simulated. Other changes reset on reload."
    },
    "Commonplace · Concept mockups": {
      "question": "Which arrangement makes reading and connected knowledge feel most comfortable?",
      "try": "Compare the three static images, then open the Reading Room or connected-knowledge prototypes to test the corresponding ideas.",
      "limit": "AI-generated visual concept images with fictional content. Controls are part of the artwork and cannot be used. Prompts are retained with the source assets."
    },
    "Commonplace · Identity": {
      "question": "Does the acorn-and-nib identity remain legible at small sizes?",
      "try": "Inspect the comparison sheet and the 16–128px icon samples. Source artwork and generated assets are in assets/brand/acorn/.",
      "limit": "An identity reference sheet. Registration preserves the study; it does not approve a product name or identity."
    }
  }
};
