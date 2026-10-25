// Canonical Duet studies. Rebuild with npm run prototypes.
export default {
  "project": "Duet",
  "source": "prototypes/duet/dist/",
  "tags": [
    "tasks",
    "notes",
    "two modes"
  ],
  "studies": [
    {
      "id": "duet",
      "group": "Duet · Tasks and notes",
      "name": "Duet · Two modes, one mind",
      "note": "A daily planner and a connected notes library with an explicit switch between doing and thinking.",
      "url": "prototypes/duet/dist/index.html"
    },
    {
      "id": "duet-preview",
      "group": "Duet · Tasks and notes",
      "name": "Duet · Notes preview",
      "note": "A captured view of the notes library and the “workspace in two acts” page.",
      "kind": "mockup",
      "lifecycle": "reference",
      "url": "prototypes/duet/preview-v2.png",
      "source": "prototypes/duet/preview-v2.png",
      "tags": [
        "image",
        "screenshot"
      ]
    }
  ],
  "questions": {
    "Duet · Tasks and notes": {
      "question": "Can tasks and notes share a workspace while keeping distinct modes?",
      "try": "Switch Tasks and Notes, edit a note, create a linked task, search the workspace, and inspect the static notes preview.",
      "limit": "A local-browser experiment with fictional starter data and fixed dates. Changes save to browser storage when available. The retained app files are in prototypes/duet/dist/; no upstream project source is included. The preview image is static."
    }
  }
};
