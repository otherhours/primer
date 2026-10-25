// Canonical Notami studies. Rebuild with npm run prototypes.
export default {
  "project": "Notami",
  "source": "prototypes/object-notes/",
  "tags": [
    "notes",
    "objects",
    "writing"
  ],
  "studies": [
    {
      "id": "sidebar-calm",
      "group": "Notami · Sidebar alternatives",
      "name": "Notami sidebar · Calm",
      "note": "Compare sidebar hierarchy while keeping the object gallery, side panel, and Focus interaction identical.",
      "url": "prototypes/object-notes/sidebar-calm.html"
    },
    {
      "id": "sidebar-capture",
      "group": "Notami · Sidebar alternatives",
      "name": "Notami sidebar · Capture",
      "note": "Compare sidebar hierarchy while keeping the object gallery, side panel, and Focus interaction identical.",
      "url": "prototypes/object-notes/sidebar-capture.html"
    },
    {
      "id": "sidebar-objects",
      "group": "Notami · Sidebar alternatives",
      "name": "Notami sidebar · Objects first",
      "note": "Compare sidebar hierarchy while keeping the object gallery, side panel, and Focus interaction identical.",
      "url": "prototypes/object-notes/sidebar-objects.html"
    },
    {
      "id": "object-notes-gallery",
      "group": "Notami · Object notes",
      "name": "Notami · Object gallery",
      "note": "Calm sidebar, typed objects, editable notes, reference links and backlinks, with a right-side object panel and explicit Focus.",
      "url": "prototypes/object-notes/index.html?direction=gallery"
    },
    {
      "id": "object-notes-quiet",
      "group": "Notami · Object notes",
      "name": "Notami · Quiet writing (retired route)",
      "note": "Retired layout experiment. This legacy URL now opens the selected Object gallery experience; the earlier layout is not preserved here.",
      "url": "prototypes/object-notes/index.html?direction=quiet",
      "lifecycle": "archived"
    },
    {
      "id": "object-notes-daily",
      "group": "Notami · Object notes",
      "name": "Notami · Daily desk (retired route)",
      "note": "Retired layout experiment. This legacy URL now opens the selected Object gallery experience; the earlier layout is not preserved here.",
      "url": "prototypes/object-notes/index.html?direction=daily",
      "lifecycle": "archived"
    }
  ],
  "questions": {
    "Notami · Sidebar alternatives": {
      "question": "Which sidebar makes capture and object browsing easiest without adding noise?",
      "try": "Compare Calm, Capture, and Objects first. Search, create an object, filter by type, open a shortcut, and enter then exit Focus from the side panel.",
      "limit": "Local-browser prototype with fictional starter data. Saving depends on browser storage; file URLs may isolate storage by page. No account or cloud sync. Export or confirm reset from the sidebar; narrow screens start with it closed."
    },
    "Notami · Object notes": {
      "question": "Does a calm gallery and connected side panel support everyday writing and retrieval?",
      "try": "Create and edit an object, connect it to a book or person, inspect backlinks, search across the workspace, star objects, and switch between the side panel and Focus. Compare sidebar variants in the top bar. Export data before resetting samples.",
      "limit": "Personal local-browser prototype with fictional starter objects and plain-text writing. No Capacities import, cloud sync, rich-text editor, arbitrary type builder, or production backend. Local saving reports availability; exported JSON has no in-app import flow. Legacy layout URLs resolve to the gallery."
    }
  }
};
