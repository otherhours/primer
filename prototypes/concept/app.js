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
  window.scrollTo({ top: 0, behavior: "smooth" });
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
  focusHeading.textContent = taskName || "Shape the Tally planning prototype";
  focusScreen.classList.add("active");
  focusScreen.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  startTimer();
  focusScreen.querySelector("[data-action='exit-focus']").focus();
}

function exitFocus(message) {
  pauseTimer();
  focusScreen.classList.remove("active");
  focusScreen.setAttribute("aria-hidden", "true");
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

document.querySelector(".task-check").addEventListener("click", (event) => {
  event.currentTarget.classList.toggle("complete");
  const isComplete = event.currentTarget.classList.contains("complete");
  event.currentTarget.setAttribute("aria-label", isComplete ? "Mark incomplete" : "Mark complete");
  showToast(isComplete ? "Finished. One commitment has room to move." : "Returned to today.");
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
