const themeButton = document.querySelector("[data-theme-toggle]");

themeButton?.addEventListener("click", () => {
  const root = document.documentElement;
  const nextTheme = root.dataset.primerTheme === "dark" ? "light" : "dark";
  root.dataset.primerTheme = nextTheme;
  themeButton.setAttribute("aria-label", `Use ${nextTheme === "dark" ? "light" : "dark"} theme`);
});

const updateProgress = () => {
  const tasks = [...document.querySelectorAll(".task-line")];
  const completedCount = tasks.filter((task) => task.dataset.complete === "true").length;
  const totalCount = tasks.length;
  const completionPercentage = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  document.querySelectorAll("[data-completed-count]").forEach((element) => {
    element.textContent = String(completedCount);
  });
  document.querySelectorAll("[data-total-count]").forEach((element) => {
    element.textContent = String(totalCount);
  });
  document.querySelectorAll("[data-completion-label]").forEach((element) => {
    element.textContent = `${completedCount} of ${totalCount} complete`;
  });
  document.querySelectorAll("[data-progress-fill]").forEach((element) => {
    element.style.width = `${completionPercentage}%`;
  });
};

document.querySelectorAll(".check").forEach((checkButton) => {
  checkButton.addEventListener("click", () => {
    const task = checkButton.closest(".task-line");
    const nextState = task.dataset.complete !== "true";
    task.dataset.complete = String(nextState);
    checkButton.setAttribute("aria-pressed", String(nextState));
    updateProgress();
  });
});

updateProgress();
