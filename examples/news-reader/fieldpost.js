const byId = (id) => document.getElementById(id);
const storageKey = "fieldpost.saved.v1";
const knownIds = new Set(stories.map((story) => story.id));
const filters = {
  inbox: { query: "", section: "" },
  saved: { query: "", section: "" },
};
let saved = new Set();
try {
  const values = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(values))
    saved = new Set(values.filter((id) => knownIds.has(id)));
} catch {
  /* Bookmarks still work for the open session. */
}
let view = "inbox";
let currentStory;
let origin;
const monthLabel = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const longDate = new Intl.DateTimeFormat("en", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const sections = [...new Set(stories.map((story) => story.section))].sort();
for (const name of sections) byId("section").add(new Option(name, name));

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function saveState(button, story) {
  const selected = saved.has(story.id);
  button.setAttribute("aria-pressed", String(selected));
  button.setAttribute("aria-label", "Save “" + story.title + "”");
  button.title = selected ? "Remove bookmark" : "Save story";
}

function makeRow(story) {
  const row = element("li", "row");
  const link = element("a", "row-link");
  link.href = "#" + view + "/story/" + story.id;
  link.dataset.story = story.id;
  const date = element("time", "date", shortDate.format(new Date(story.date)));
  date.dateTime = story.date;
  link.append(
    element("span", "row-title", story.title),
    element("span", "category", story.section),
    date,
  );
  const save = element("button", "row-save");
  save.type = "button";
  save.dataset.save = story.id;
  const icon = element("span", "bookmark");
  icon.setAttribute("aria-hidden", "true");
  save.append(icon);
  saveState(save, story);
  row.append(link, save);
  return row;
}

function drawList() {
  const { query, section } = filters[view];
  byId("search").value = query;
  byId("section").value = section;
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = stories.filter((story) => {
    const searchable = [story.title, story.author, story.section, ...story.body]
      .join(" ")
      .toLowerCase();
    return (
      (view === "inbox" || saved.has(story.id)) &&
      (!section || story.section === section) &&
      terms.every((term) => searchable.includes(term))
    );
  });
  const groups = byId("groups");
  groups.replaceChildren();
  const monthLists = new Map();
  for (const story of results) {
    const month = monthLabel.format(new Date(story.date));
    if (!monthLists.has(month)) {
      const heading = element("h2", "month", month);
      const list = element("ul", "stories");
      groups.append(heading, list);
      monthLists.set(month, list);
    }
    monthLists.get(month).append(makeRow(story));
  }
  byId("list-title").textContent = view === "inbox" ? "Inbox" : "Saved";
  byId("result-count").textContent =
    results.length + (results.length === 1 ? " story" : " stories");
  byId("empty").hidden = results.length > 0;
  if (!results.length) {
    const filtered = Boolean(query.trim() || section);
    byId("empty-heading").textContent = filtered
      ? "No matching stories"
      : "No saved stories yet";
    byId("empty-hint").textContent = filtered
      ? "Clear " +
        [
          query.trim() && "the search “" + query.trim() + "”",
          section && "the " + section + " section filter",
        ]
          .filter(Boolean)
          .join(" and ") +
        " to see more stories."
      : "Use the bookmark beside a story to keep it here.";
    byId("reset").textContent = filtered ? "Clear filters" : "Browse inbox";
  }
}

function drawReader(story) {
  byId("back").href = "#" + view;
  byId("back-label").textContent = view === "saved" ? "Saved" : "Inbox";
  document.querySelector(".cover").hidden = !story.cover;
  byId("article-section").textContent = story.section;
  byId("article-title").textContent = story.title;
  const date = element("time", "", longDate.format(new Date(story.date)));
  date.dateTime = story.date;
  byId("byline").replaceChildren(
    ...(story.author ? ["By " + story.author + " · "] : []),
    date,
  );
  byId("prose").replaceChildren(
    ...story.body.map((text) => element("p", "", text)),
  );
  byId("save-label").textContent = saved.has(story.id) ? "Saved" : "Save story";
  saveState(byId("article-save"), story);
}

function updateCount() {
  byId("saved-count").textContent = saved.size || "";
}

function route(initial = false) {
  const [collection, type, id] = location.hash.slice(1).split("/");
  view = collection === "saved" ? "saved" : "inbox";
  currentStory = type === "story" && stories.find((story) => story.id === id);
  for (const name of Object.keys(filters)) {
    const nav = byId("nav-" + name);
    if (name === view)
      nav.setAttribute("aria-current", currentStory ? "location" : "page");
    else nav.removeAttribute("aria-current");
  }
  byId("reader").hidden = !currentStory;
  byId("inbox").hidden = Boolean(currentStory);
  if (currentStory) {
    drawReader(currentStory);
    document.title = currentStory.title + " · Fieldpost";
    window.scrollTo(0, 0);
    if (!initial) byId("article-title").focus({ preventScroll: true });
  } else {
    drawList();
    document.title = byId("list-title").textContent + " · Fieldpost";
    if (!initial && origin && origin.view === view) {
      const target =
        document.querySelector('[data-story="' + origin.id + '"]') ||
        byId("list-title");
      target.focus({ preventScroll: true });
      window.scrollTo(0, origin.scroll);
    } else if (!initial) {
      window.scrollTo(0, 0);
      byId("list-title").focus({ preventScroll: true });
    }
    origin = undefined;
  }
  updateCount();
}

function toggleSave(story) {
  if (saved.has(story.id)) saved.delete(story.id);
  else saved.add(story.id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    /* Session-only storage. */
  }
  updateCount();
}

byId("groups").addEventListener("click", (event) => {
  const link = event.target.closest("[data-story]");
  if (
    link &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  ) {
    origin = { id: link.dataset.story, view, scroll: window.scrollY };
  }
  const button = event.target.closest("[data-save]");
  if (!button) return;
  const story = stories.find((item) => item.id === button.dataset.save);
  toggleSave(story);
  if (view === "saved") {
    const buttons = [...byId("groups").querySelectorAll("[data-save]")];
    const index = buttons.indexOf(button);
    drawList();
    const remaining = byId("groups").querySelectorAll("[data-save]");
    (remaining[Math.min(index, remaining.length - 1)] || byId("reset")).focus();
  } else saveState(button, story);
});
byId("article-save").addEventListener("click", () => {
  toggleSave(currentStory);
  drawReader(currentStory);
});
byId("back").addEventListener("click", (event) => {
  if (
    origin &&
    origin.id === currentStory.id &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.shiftKey
  ) {
    event.preventDefault();
    history.back();
  }
});
byId("search").addEventListener("input", (event) => {
  filters[view].query = event.target.value;
  drawList();
});
byId("section").addEventListener("change", (event) => {
  filters[view].section = event.target.value;
  drawList();
});
byId("reset").addEventListener("click", () => {
  if (filters[view].query.trim() || filters[view].section) {
    filters[view] = { query: "", section: "" };
    drawList();
    byId("search").focus();
  } else location.hash = "inbox";
});
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  byId("main").focus();
});
history.scrollRestoration = "manual";
window.addEventListener("hashchange", () => route());
route(true);
