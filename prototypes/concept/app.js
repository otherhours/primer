// Compose concept data into the same card markup used by the Tally board.
const conceptTasks = [
  {title: "Shape the Tally planning prototype", estimate: "about 2 hours", session: "9:30 am", quality: true},
  {title: "Review the token naming", estimate: "about 45m", session: "11:30 am"}
];
const todayColumn = document.querySelector('.attention-column .tally-day');
todayColumn.querySelector('[data-day-name]').textContent = 'Saturday';
todayColumn.querySelector('[data-day-date]').textContent = 'October 10';
todayColumn.querySelector('[data-open-count]').hidden = false;
todayColumn.querySelector('[data-open-count]').textContent = '2';
todayColumn.querySelector('.tally-task-list').setAttribute('data-concept-tasks', '');
todayColumn.querySelector('[data-add-task]').dataset.action = 'open-add';
for (const task of conceptTasks) {
  const card = document.querySelector("#concept-task-template").content.firstElementChild.cloneNode(true);
  card.dataset.focusTask = task.title;
  card.querySelector("[data-task-title]").textContent = task.title;
  card.querySelector("[data-complete-label]").textContent = `Complete ${task.title}`;
  card.querySelector("[data-estimate]").textContent = task.estimate;
  card.querySelector("[data-session]").textContent = task.session;
  if (task.quality) {
    const focus = document.createElement('button');
    focus.type = 'button'; focus.dataset.action = 'focus'; focus.className = 'concept-card-focus';
    focus.textContent = 'Enter focus →'; card.append(focus);
  }
  document.querySelector("[data-concept-tasks]").append(card);
}
// Use the same day-column and card templates for the weekly rhythm and holding tank.
for (const original of document.querySelectorAll('.week-grid .day-card')) {
  const column = document.querySelector('#concept-day-template').content.firstElementChild.cloneNode(true);
  column.querySelector('[data-day-name]').textContent = original.querySelector('span').textContent;
  column.querySelector('[data-day-date]').textContent = original.querySelector('strong').textContent;
  column.querySelector('[data-add-task]').remove(); column.querySelector('form').remove();
  const card = document.querySelector('#concept-task-template').content.firstElementChild.cloneNode(true);
  card.querySelector('[data-task-title]').textContent = original.querySelector('h3').textContent;
  card.querySelector('[data-session]').textContent = original.querySelector('p').textContent;
  card.querySelector('[data-estimate]').hidden = true;
  card.querySelector('.task-check').hidden = true;
  column.querySelector('.tally-task-list').append(card); original.replaceWith(column);
}
for (const original of document.querySelectorAll('.holding-item')) {
  const card = document.querySelector('#concept-task-template').content.firstElementChild.cloneNode(true);
  card.classList.add('holding-item');
  card.querySelector('[data-task-title]').textContent = original.querySelector('h3').textContent;
  card.querySelector('[data-session]').textContent = original.querySelector('p').textContent;
  card.querySelector('[data-estimate]').textContent = original.querySelector('.size').textContent;
  card.querySelector('.task-check').hidden = true;
  const pull = original.querySelector('button'); pull.classList.add('concept-card-focus'); card.append(pull);
  original.replaceWith(card);
}
for (const original of document.querySelectorAll('.craft-list-item')) {
  const card = document.querySelector('#concept-task-template').content.firstElementChild.cloneNode(true);
  card.classList.add('concept-craft-card');
  card.querySelector('[data-task-title]').textContent = original.querySelector('strong').textContent;
  card.querySelector('[data-session]').textContent = original.querySelector('small').textContent;
  card.querySelector('[data-estimate]').hidden = true;
  card.querySelector('.task-check').hidden = true;
  original.replaceWith(card);
}
const conceptCalendar = document.querySelector(".concept-calendar-frame .tally-calendar");
conceptCalendar.querySelector("[data-calendar-weekday]").textContent = "Attention map";
conceptCalendar.querySelector("[data-calendar-date]").textContent = "Saturday";
conceptCalendar.querySelector(".calendar-note").textContent = "October 10 · Attention reserved, not deadlines";
conceptCalendar.querySelector(".calendar-hours").replaceWith(document.querySelector("#concept-attention-template").content.cloneNode(true));
document.querySelector(".tally-demo-bar > span").textContent = "Slow productivity concept · Illustrative interactions";
document.querySelector('.demo-tools a').href = '../../index.html#concept';
document.querySelector('.topbar [aria-label="Search"]').addEventListener('click', () => document.querySelector('input[type="search"]').focus());
document.querySelector("[data-tally-reset]").addEventListener("click", () => location.reload());
document.querySelector("button[data-tally-theme]").addEventListener("click", event => {
  const dark = document.documentElement.dataset.tallyTheme !== "dark";
  document.documentElement.dataset.tallyTheme = dark ? "dark" : "light";
  event.currentTarget.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} theme`);
});
let conceptCalendarVisible = true;
document.querySelectorAll("[data-calendar-toggle]").forEach(button => button.addEventListener("click", () => {
  conceptCalendarVisible = !conceptCalendarVisible;
  document.querySelector(".concept-calendar-frame").hidden = !conceptCalendarVisible;
  document.querySelectorAll("[data-calendar-toggle]").forEach(control => control.setAttribute("aria-expanded", String(conceptCalendarVisible)));
}));
document.querySelectorAll('dialog button[value="cancel"]').forEach(button => { button.formNoValidate = true; });

const screenLinks = [...document.querySelectorAll("[data-screen-link]")];
const screens = [...document.querySelectorAll("[data-screen]")];
const focusScreen = document.querySelector("#focus");
const focusHeading = document.querySelector("[data-focus-heading]");
const addDialog = document.querySelector("#add-dialog");
const reflectionDialog = document.querySelector("#reflection-dialog");
const toast = document.querySelector(".toast");
const focusTimer = document.querySelector(".breathing-orbit span");
const validScreens = new Set(screens.map((screen) => screen.dataset.screen));
const keyboardScreens = {
  t: "today",
  w: "week",
  c: "craft"
};

let activeScreen = "today";
let timerSeconds = 42 * 60 + 18;
let timerInterval = null;
let toastTimeout = null;
let focusReturnTarget = null;

function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function showScreen(screenName, updateHistory = true) {
  if (!validScreens.has(screenName)) {
    screenName = "today";
  }

  activeScreen = screenName;
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.dataset.screen === screenName);
  });
  screenLinks.forEach((link) => {
    const isActive = link.dataset.screenLink === screenName;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (updateHistory) {
    history.replaceState(null, "", `#${screenName}`);
  }
  document.querySelector(".concept-content").scrollTo({ top: 0, behavior: "auto" });
}

function formatTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function startTimer() {
  if (timerInterval) {
    return;
  }

  timerInterval = window.setInterval(() => {
    timerSeconds += 1;
    focusTimer.textContent = formatTimer(timerSeconds);
  }, 1000);
}

function pauseTimer() {
  window.clearInterval(timerInterval);
  timerInterval = null;
}

function enterFocus(taskName) {
  focusReturnTarget = document.activeElement;
  focusHeading.textContent = taskName || "Shape the Tally planning prototype";
  focusScreen.classList.add("active");
  focusScreen.setAttribute("aria-hidden", "false");
  document.querySelectorAll('.tally-rail, .tally-header, .tally-demo-bar, .concept-nav, .screen').forEach(element => { element.inert = true; });
  focusScreen.querySelector('[data-action="pause-focus"]').textContent = 'Pause';
  document.body.style.overflow = "hidden";
  startTimer();
  focusScreen.querySelector("[data-action='exit-focus']").focus();
}

function exitFocus(message) {
  pauseTimer();
  focusScreen.classList.remove("active");
  focusScreen.setAttribute("aria-hidden", "true");
  document.querySelectorAll('.tally-rail, .tally-header, .tally-demo-bar, .concept-nav, .screen').forEach(element => { element.inert = false; });
  focusReturnTarget?.focus();
  document.body.style.overflow = "";
  if (message) {
    showToast(message);
  }
}

screenLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showScreen(link.dataset.screenLink);
  });
});

document.addEventListener("click", (event) => {
  const actionTarget = event.target.closest("[data-action]");
  if (!actionTarget) {
    return;
  }

  const action = actionTarget.dataset.action;
  if (action === "open-add") {
    addDialog.showModal();
  }
  if (action === "open-reflection") {
    reflectionDialog.showModal();
  }
  if (action === "focus") {
    const taskCard = actionTarget.closest("[data-focus-task]");
    enterFocus(taskCard?.dataset.focusTask);
  }
  if (action === "exit-focus") {
    exitFocus();
  }
  if (action === "pause-focus") {
    if (timerInterval) {
      pauseTimer();
      actionTarget.textContent = "Resume";
      showToast("Paused. The work will wait.");
    } else {
      startTimer();
      actionTarget.textContent = "Pause";
    }
  }
  if (action === "finish-session") {
    exitFocus("Session set down. The work can continue another time.");
  }
});

document.querySelectorAll("[data-complete]").forEach(input => {
  input.addEventListener("change", () => {
    input.closest(".tally-task-card").classList.toggle("is-complete", input.checked);
    showToast(input.checked ? "Finished deliberately. Nothing else is added to today." : "Returned to today.");
  });
});
document.querySelector('[data-board-view="board"]').addEventListener("click", () => showScreen("today"));
document.querySelector('input[type="search"]').addEventListener("input", event => {
  const query = event.target.value.toLowerCase().trim();
  document.querySelectorAll("[data-concept-tasks] .tally-task-card, .holding-item").forEach(item => {
    item.hidden = !item.textContent.toLowerCase().includes(query);
  });
});

document.querySelector(".principle-strip > button").addEventListener("click", (event) => {
  event.currentTarget.closest(".principle-strip").remove();
});

document.querySelectorAll(".holding-item button").forEach((button) => {
  button.addEventListener("click", () => {
    showToast("There is room—but pulling work is still a choice.");
  });
});

addDialog.addEventListener("close", () => {
  if (addDialog.returnValue !== "default") {
    return;
  }

  const formData = new FormData(addDialog.querySelector("form"));
  const destination = formData.get("destination");
  const destinationLabel = destination === "active" ? "the open commitment slot" : "the holding tank";
  showToast(`Captured in ${destinationLabel}.`);
  addDialog.querySelector("form").reset();
});

reflectionDialog.addEventListener("close", () => {
  if (reflectionDialog.returnValue === "default") {
    showToast("The day is set down. Nothing else is required.");
  }
});

window.addEventListener("hashchange", () => {
  showScreen(window.location.hash.slice(1), false);
});

document.addEventListener("keydown", (event) => {
  if (focusScreen.classList.contains('active') && event.key === 'Tab') {
    const controls = [...focusScreen.querySelectorAll('a[href], button')];
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    return;
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !focusScreen.classList.contains('active')) {
    event.preventDefault(); document.querySelector('input[type="search"]').focus(); return;
  }
  const isEditing = event.target.matches("input, textarea, select");
  if (isEditing || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }

  if (event.key === "Escape" && focusScreen.classList.contains("active")) {
    exitFocus();
    return;
  }

  const requestedScreen = keyboardScreens[event.key.toLowerCase()];
  if (requestedScreen && !focusScreen.classList.contains("active")) {
    showScreen(requestedScreen);
  }
});

showScreen(window.location.hash.slice(1) || activeScreen, false);
