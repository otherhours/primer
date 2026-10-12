const TODAY = "2026-10-10";
const STORAGE_KEY = "tally-sunsama-feature-studies-v1";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let taskCardTemplate = "";
let addTaskTemplate = "";

const features = [
  {
    id: "board-current-board-wide",
    name: "Wider Board",
    context: "The task list and timeline share the available width.",
    layout: "current-board-wide",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-task-led-board",
    name: "Task-led Board",
    context: "Tasks lead while appointments stay in a compact rail.",
    layout: "task-led-board",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-split-focus-v2",
    name: "Quiet Split",
    context: "Choose a few intentions and protect their working sessions.",
    layout: "split-focus-v2",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-day-cockpit-v2",
    name: "Quiet Cockpit",
    context: "Chosen work, a gentle rhythm, and room to leave things alone.",
    layout: "day-cockpit-v2",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-split-focus",
    name: "Split Focus",
    context: "Tasks and a daily timeline sit side by side.",
    layout: "split-focus",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-flow-lanes",
    name: "Flow Lanes",
    context: "Work moves through Now, Next, and Later.",
    layout: "flow-lanes",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-agenda-ribbon",
    name: "Agenda Ribbon",
    context: "A schedule ribbon above the task list and daily intention.",
    layout: "agenda-ribbon",
    defaultView: "today",
    defaultPanel: "backlog"
  },
  {
    id: "board-day-cockpit",
    name: "Day Cockpit",
    context: "A daily overview above tasks and the schedule.",
    layout: "day-cockpit",
    defaultView: "today",
    defaultPanel: "backlog"
  }
];

const seedTasks = () => [
  {
    id: 24,
    title: "Shape the Tally interaction model",
    description: "Resolve how commitments, deadlines, and working sessions relate.",
    project: "Primer / Tally",
    channel: "product",
    minutes: 120,
    spent: 74,
    day: TODAY,
    done: false,
    status: "active",
    priority: "P1",
    deadline: "2026-10-14",
    source: "Tally",
    horizon: "now",
    order: 1,
    subtasks: ["Map the core objects", "Prototype scheduling", "Stress-test recurring work"],
    checked: [0],
    sessions: [{ day: TODAY, start: "09:30", end: "11:30", color: "orange" }],
    events: [{ type: "commit", to: TODAY }]
  },
  {
    id: 31,
    title: "Fix semantic token aliases",
    description: "Three aliases still resolve to deprecated palette values.",
    project: "Primer system",
    channel: "product",
    minutes: 45,
    spent: 20,
    day: TODAY,
    done: false,
    status: "blocked",
    priority: "P1",
    deadline: TODAY,
    source: "GitHub",
    horizon: "now",
    order: 2,
    blockedBy: "Dark-theme naming decision",
    subtasks: ["Audit aliases", "Update generator", "Refresh snapshots"],
    checked: [0],
    sessions: [],
    events: [{ type: "commit", to: TODAY }]
  },
  {
    id: 18,
    title: "Prepare client portal walkthrough",
    description: "Demo permissions, invoice review, and the onboarding sequence.",
    project: "Client portal",
    channel: "client",
    minutes: 90,
    spent: 0,
    day: TODAY,
    done: false,
    status: "ready",
    priority: "P1",
    deadline: "2026-10-12",
    source: "Linear",
    horizon: "now",
    order: 3,
    subtasks: ["Clean demo data", "Record fallback", "Send agenda", "Test permissions", "Rehearse"],
    checked: [0, 1, 2],
    sessions: [{ day: TODAY, start: "14:00", end: "15:00", color: "purple" }],
    events: [{ type: "commit", to: TODAY }]
  },
  {
    id: 42,
    title: "Review accessibility pull request",
    description: "Review focus restoration and reduced-motion coverage.",
    project: "Primer system",
    channel: "product",
    minutes: 30,
    spent: 0,
    day: "backlog",
    done: false,
    status: "inbox",
    priority: "P2",
    deadline: "2026-10-13",
    source: "GitHub",
    horizon: "next",
    order: 7,
    subtasks: ["Read diff", "Run keyboard path", "Leave review"],
    checked: [],
    sessions: [],
    events: []
  },
  {
    id: 7,
    title: "Send monthly invoices",
    description: "Three invoices. Confirm Northwind purchase-order number.",
    project: "Business admin",
    channel: "admin",
    minutes: 20,
    spent: 0,
    day: TODAY,
    done: false,
    status: "ready",
    priority: "P2",
    deadline: TODAY,
    source: "Recurring",
    recurrence: "Monthly on the 10th",
    horizon: "now",
    order: 4,
    subtasks: ["Northwind", "Acme", "Fabrikam"],
    checked: [],
    sessions: [{ day: TODAY, start: "16:10", end: "16:30", color: "green" }],
    events: [{ type: "commit", to: TODAY }]
  },
  {
    id: 9,
    title: "Book a dentist appointment",
    description: "Prefer Tuesday or Thursday morning.",
    project: "Personal",
    channel: "admin",
    minutes: 10,
    spent: 0,
    day: "backlog",
    done: false,
    status: "holding",
    priority: "P3",
    deadline: null,
    source: "Tally",
    horizon: "later",
    order: 10,
    subtasks: [],
    checked: [],
    sessions: [],
    events: []
  },
  {
    id: 36,
    title: "Run accessibility audit",
    description: "Keyboard, screen reader, zoom, contrast, and reduced motion.",
    project: "Primer / Tally",
    channel: "product",
    minutes: 60,
    spent: 0,
    day: "2026-10-11",
    done: false,
    status: "blocked",
    priority: "P2",
    deadline: "2026-10-16",
    source: "Tally",
    horizon: "next",
    order: 6,
    blockedBy: "PRI-31 · Fix semantic token aliases",
    subtasks: ["Keyboard path", "VoiceOver pass", "200% zoom", "Contrast"],
    checked: [],
    sessions: [],
    events: [{ type: "commit", to: "2026-10-11" }]
  },
  {
    id: 28,
    title: "Write the Tally product principles",
    description: "Turn the philosophy into product-level decision rules.",
    project: "Primer / Tally",
    channel: "planning",
    minutes: 90,
    spent: 0,
    day: "backlog",
    done: false,
    status: "holding",
    priority: "P2",
    deadline: "2026-10-20",
    source: "Notion",
    horizon: "later",
    order: 9,
    subtasks: ["Draft", "Add counterexamples", "Edit"],
    checked: [],
    sessions: [],
    events: []
  },
  {
    id: 11,
    title: "Weekly project review",
    description: "Review active commitments, blocked work, and hard constraints.",
    project: "Planning",
    channel: "planning",
    minutes: 30,
    spent: 0,
    day: TODAY,
    done: false,
    status: "ready",
    priority: "P2",
    deadline: null,
    source: "Recurring",
    recurrence: "Every Saturday",
    horizon: "now",
    order: 5,
    subtasks: ["Active commitments", "Blocked work", "Upcoming deadlines"],
    checked: [],
    sessions: [{ day: TODAY, start: "15:30", end: "16:00", color: "blue" }],
    events: [{ type: "commit", to: TODAY }]
  },
  {
    id: 13,
    title: "Renew tally.so domain",
    description: "Confirm the renewal payment method before submitting.",
    project: "Business admin",
    channel: "admin",
    minutes: 10,
    spent: 0,
    day: "2026-10-11",
    done: false,
    status: "ready",
    priority: "P1",
    deadline: "2026-10-12",
    source: "Email",
    horizon: "next",
    order: 8,
    subtasks: ["Check payment method", "Renew", "Save receipt"],
    checked: [],
    sessions: [],
    events: [{ type: "commit", to: "2026-10-11" }]
  },
  {
    id: 51,
    title: "Synthesize planner research notes",
    description: "Twenty-seven highlights imported from six sources.",
    project: "Primer / Tally",
    channel: "planning",
    minutes: 60,
    spent: 0,
    day: "backlog",
    done: false,
    status: "inbox",
    priority: "P3",
    deadline: null,
    source: "Readwise",
    horizon: "next",
    order: 11,
    subtasks: ["Cluster patterns", "Extract tensions", "Link evidence"],
    checked: [],
    sessions: [],
    events: []
  }
];

const seedState = () => ({
  tasks: seedTasks(),
  triage: [
    {
      id: "triage-github",
      title: "Review keyboard-navigation regression",
      description: "Imported from GitHub issue #192.",
      source: "GitHub",
      project: "Primer system",
      minutes: 30,
      state: "new"
    },
    {
      id: "triage-email",
      title: "Follow up on Northwind invoice terms",
      description: "Created from a starred email.",
      source: "Gmail",
      project: "Business admin",
      minutes: 15,
      state: "new"
    },
    {
      id: "triage-linear",
      title: "Investigate onboarding drop-off",
      description: "Assigned in Linear by Maya.",
      source: "Linear",
      project: "Client portal",
      minutes: 60,
      state: "new"
    }
  ],
  selectedFeature: "agenda"
});

let persistedState;
try {
  persistedState = JSON.parse(localStorage.getItem(STORAGE_KEY));
} catch {
  persistedState = null;
}

const state = persistedState?.tasks ? persistedState : seedState();
const urlFeature = new URLSearchParams(window.location.search).get("feature");
let featureIndex = Math.max(0, features.findIndex((feature) => feature.id === (urlFeature || state.selectedFeature)));
let selectedDate = TODAY;
let view = features[featureIndex].defaultView;
let panel = features[featureIndex].defaultPanel;
let channelFilter = "";
let searchQuery = "";
let editingTaskId = null;
let dialogMode = null;
let draggingTaskId = null;
let playlistElapsed = 74 * 60 + 22;
let playlistTimer = null;

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]
  );
}

function dateLabel(day, options = { month: "long", day: "numeric" }) {
  return new Date(`${day}T12:00:00`).toLocaleDateString("en-US", options);
}

function shiftDate(day, amount) {
  const value = new Date(`${day}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

function displayPlace(day) {
  return day === "backlog" ? "Backlog" : dateLabel(day, { month: "short", day: "numeric" });
}

function formatDuration(minutes) {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

function formatEstimate(minutes) {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}

function taskById(taskId) {
  return state.tasks.find((task) => task.id === Number(taskId));
}

function activeFeature() {
  return features[featureIndex];
}

function visibleTasks(tasks) {
  const query = searchQuery.trim().toLowerCase();
  return tasks.filter(task => (!channelFilter || task.channel === channelFilter) && (!query || `${task.title} ${task.description || ''}`.toLowerCase().includes(query)));
}

function save(renderAfter = true) {
  state.selectedFeature = activeFeature().id;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast("Changes could not be saved in this browser.");
  }
  if (renderAfter) {
    render();
  }
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function deadlineText(deadline) {
  if (!deadline) {
    return "No deadline";
  }
  if (deadline === TODAY) {
    return "Today";
  }
  return dateLabel(deadline, { month: "short", day: "numeric" });
}

function isDeadlineNear(task) {
  return task.deadline && task.deadline <= shiftDate(TODAY, 2) && !task.done;
}

function sessionForDay(task, day = selectedDate) {
  return task.sessions.find((session) => session.day === day);
}

function calendarPosition(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return ((hours * 60 + minutes - 6 * 60) / 60) * 65;
}

function featureTaskAdornment(task, index) {
  const featureId = activeFeature().id;
  if (featureId === "agenda" && task.status === "blocked") {
    return `<span class="dependency-chip">! ${escapeHtml(task.blockedBy)}</span>`;
  }
  if (featureId === "pull") {
    return `<span class="feature-chip">${escapeHtml(task.status === "active" ? "IN PROGRESS" : task.status.toUpperCase())}</span>`;
  }
  if (featureId === "horizons") {
    return `<span class="horizon-chip">${escapeHtml(task.horizon.toUpperCase())}</span>`;
  }
  if (featureId === "dependencies" && task.blockedBy) {
    return `<span class="dependency-chip">Blocked by ${escapeHtml(task.blockedBy)}</span>`;
  }
  if (featureId === "playlist") {
    return `<div class="playlist-controls"><button type="button" data-action="move-up" data-task-id="${task.id}" aria-label="Move task earlier">↑</button><button type="button" data-action="move-down" data-task-id="${task.id}" aria-label="Move task later">↓</button></div>`;
  }
  if (featureId === "radar" && isDeadlineNear(task)) {
    return `<span class="risk-chip">${task.status === "blocked" ? "Decision needed" : "Deadline near"}</span>`;
  }
  if (task.recurrence) {
    return `<span class="feature-chip">↻ ${escapeHtml(task.recurrence)}</span>`;
  }
  return "";
}

// Fill the shared HTML's named data hooks while keeping the workbench's
// existing string renderer, delegated actions, and drag targets.
function sharedCardField(markup, field, content) {
  const expression = new RegExp(`(<span[^>]*data-${field}(?=[\\s=>])[^>]*>)[\\s\\S]*?(</span>)`);
  return markup.replace(expression, (_, start, end) => start + content + end);
}

function renderSharedAddTask(day) {
  return addTaskTemplate.split('<form')[0]
    .replace(/data-add-task(?:="")?/, `data-action="add-task" data-day="${escapeHtml(day)}"`);
}

function renderTaskCard(task, index = 0, options = {}) {
  const session = sessionForDay(task, options.day || selectedDate);
  const checked = task.checked || [];
  const taskClasses = ['tally-task-card', 'task-card', task.done ? 'completed' : '', task.status === 'blocked' ? 'blocked' : '', activeFeature().id === 'radar' && isDeadlineNear(task) ? 'at-risk' : ''].filter(Boolean).join(' ');
  let markup = taskCardTemplate
    .replace('<li class="tally-task-card">', `<article class="${taskClasses}" data-task-id="${task.id}" draggable="${!task.done}">`)
    .replace(/<\/li>$/, '</article>')
    .replace(/data-complete(?:="")?/, `data-complete data-action="complete-task" data-task-id="${task.id}" ${task.done ? 'checked' : ''}`);
  markup = sharedCardField(markup, 'complete-label', `${task.done ? 'Reopen' : 'Complete'} ${escapeHtml(task.title)}`);
  const sequence = activeFeature().id === 'playlist' && !options.compact ? `<span class="sequence-number">${String(index + 1).padStart(2, '0')}</span>` : '';
  markup = sharedCardField(markup, 'task-title', `${sequence}<button class="task-name" type="button" data-action="open-task" data-task-id="${task.id}">${escapeHtml(task.title)}</button>`);
  markup = sharedCardField(markup, 'estimate', formatEstimate(task.minutes));
  markup = sharedCardField(markup, 'session', session ? `<button class="task-time" type="button" data-action="schedule-task" data-task-id="${task.id}">${escapeHtml(session.start)}–${escapeHtml(session.end)}</button>` : '');
  if (!session) markup = markup.replace(/data-session(?:="")?>/, 'data-session hidden>');
  const subtasks = options.showSubtasks !== false ? task.subtasks.map((title, subtaskIndex) => `<li><label><input type="checkbox" data-subtask="${task.id}:${subtaskIndex}" ${checked.includes(subtaskIndex) ? 'checked' : ''}>${escapeHtml(title)}</label></li>`).join('') : '';
  markup = markup.replace(/<ul class="tally-subtasks"[^>]*>[\s\S]*?<\/ul>/, `<ul class="tally-subtasks" ${subtasks ? '' : 'hidden'}>${subtasks}</ul>`);
  const description = options.showDescription ? `<p class="task-description">${escapeHtml(task.description)}</p>` : '';
  const deadline = task.deadline ? `<button class="task-time deadline" type="button" data-action="open-task" data-task-id="${task.id}">Due ${escapeHtml(deadlineText(task.deadline))}</button>` : '';
  const stages = activeFeature().layout === 'flow-lanes' ? `<div class="layout-stage-controls" aria-label="Move through the day">${['now', 'next', 'later'].map(stage => `<button type="button" data-action="layout-stage" data-task-id="${task.id}" data-stage="${stage}">${stage}</button>`).join('')}</div>` : '';
  const footer = `<div class="task-foot"><span class="source">${task.source === 'GitHub' ? '◇' : task.source === 'Linear' ? 'L' : task.source === 'Notion' ? 'N' : '◈'}</span><span class="channel ${escapeHtml(task.channel)}"><span class="hash">#</span> ${escapeHtml(task.channel)}</span><button class="task-menu" type="button" data-action="task-menu" data-task-id="${task.id}" aria-label="Actions for ${escapeHtml(task.title)}">⋯</button></div>`;
  return markup.replace('</article>', `${deadline}${description}${featureTaskAdornment(task, index)}${stages}${footer}</article>`);
}

function agendaBanner(tasksForDay) {
  if (activeFeature().id !== "agenda") {
    return "";
  }
  const blockedCount = tasksForDay.filter((task) => task.status === "blocked" && !task.done).length;
  const deadlineCount = tasksForDay.filter(isDeadlineNear).length;
  return `
    <div class="feature-banner ${blockedCount ? "alert-banner" : ""}">
      <span>◎</span>
      <strong>${blockedCount ? `${blockedCount} blocked task needs a decision` : "Today’s order is workable"}</strong>
      <span>${deadlineCount} deadline${deadlineCount === 1 ? "" : "s"} within 48h</span>
      <button type="button" data-action="agenda-sort">Sort by attention</button>
    </div>
  `;
}

function playlistNow(tasksForDay) {
  if (activeFeature().id !== "playlist") {
    return "";
  }
  const currentTask = [...tasksForDay]
    .filter((task) => !task.done)
    .sort((first, second) => first.order - second.order)[0];
  if (!currentTask) {
    return "";
  }
  const hours = Math.floor(playlistElapsed / 3600);
  const minutes = Math.floor((playlistElapsed % 3600) / 60);
  const seconds = playlistElapsed % 60;
  const elapsed = `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return `
    <div class="now-playing">
      <div>
        <span>▶</span>
        <strong>${escapeHtml(currentTask.title)}</strong>
        <time>${elapsed}</time>
        <button type="button" data-action="toggle-playlist">${playlistTimer ? "Pause" : "Resume"}</button>
      </div>
      <p>Sequence, not a promise · ${formatEstimate(currentTask.minutes)} estimated</p>
    </div>
  `;
}

function radarSummary(tasksForDay) {
  if (activeFeature().id !== "radar") {
    return "";
  }
  const riskTasks = tasksForDay.filter((task) => isDeadlineNear(task) || task.status === "blocked");
  return `
    <div class="risk-summary">
      <span>!</span>
      <strong>${riskTasks.length} items need attention</strong>
      <span>Ordered by consequence, not urgency theater.</span>
      <button type="button" data-panel-link="radar">Review signals</button>
    </div>
  `;
}

function dayColumn(day) {
  let tasksForDay = visibleTasks(state.tasks.filter((task) => task.day === day));
  const featureId = activeFeature().id;
  if (featureId === "playlist") {
    tasksForDay = [...tasksForDay].sort((first, second) => first.order - second.order);
  }
  if (featureId === "agenda") {
    tasksForDay = [...tasksForDay].sort((first, second) => {
      const firstWeight = first.status === "blocked" ? 0 : isDeadlineNear(first) ? 1 : first.order;
      const secondWeight = second.status === "blocked" ? 0 : isDeadlineNear(second) ? 1 : second.order;
      return firstWeight - secondWeight;
    });
  }
  const totalMinutes = tasksForDay.filter((task) => !task.done).reduce((sum, task) => sum + task.minutes, 0);
  const activeCount = tasksForDay.filter((task) => task.status === "active" && !task.done).length;
  const wipLimit = 3;
  const title = dateLabel(day, { weekday: "long" });

  return `
    <section class="day-column" data-drop-day="${day}">
      <header class="day-heading">
        <div class="day-heading-row">
          <div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(dateLabel(day))}${day === TODAY ? " · Today" : ""}</p></div>
          <div class="day-heading-actions">
            ${featureId === "pull" ? `<span class="wip-limit ${activeCount >= wipLimit ? "full" : ""}">WIP ${activeCount}/${wipLimit}</span>` : ""}
            <button type="button" data-action="day-menu">•••</button>
          </div>
        </div>
        <div class="workload ${totalMinutes > 480 ? "over" : ""}"><span style="width:${Math.min(100, (totalMinutes / 480) * 100)}%"></span></div>
        <div class="workload-note"><span>${formatDuration(totalMinutes)} planned</span><span>8:00 capacity</span></div>
      </header>
      ${day === selectedDate ? agendaBanner(tasksForDay) : ""}
      ${day === selectedDate ? playlistNow(tasksForDay) : ""}
      ${day === selectedDate ? radarSummary(tasksForDay) : ""}
      <div class="add-row">
        ${renderSharedAddTask(day)}
        <span class="estimate">${formatDuration(totalMinutes)}</span>
      </div>
      ${featureId === "pull" && activeCount < wipLimit ? `<button class="pull-button" type="button" data-panel-link="backlog">＋ Pull from backlog</button>` : ""}
      ${tasksForDay.map((task, index) => renderTaskCard(task, index, {
        day,
        showSubtasks: view === "today",
        showDescription: false
      })).join("") || `<p class="empty">No tasks planned</p>`}
    </section>
  `;
}

function renderTodayLayout(layout) {
  const tasks = visibleTasks(state.tasks.filter(task => task.day === selectedDate));
  const remaining = tasks.filter(task => !task.done);
  const chosen = remaining.filter(task => task.status === "active").slice(0, 3);
  for (const task of remaining) {
    if (chosen.length >= 3) break;
    if (!chosen.includes(task) && task.status !== "blocked") chosen.push(task);
  }
  const rest = tasks.filter(task => !chosen.includes(task));
  const planned = remaining.reduce((sum, task) => sum + task.minutes, 0);
  const cards = (items, compact = false) => items.map((task, index) => renderTaskCard(task, index, {
    showSubtasks: !compact, showDescription: !compact
  })).join("") || '<p class="empty">Nothing here. Leave some room.</p>';
  const list = (title, items, compact = false, description = "", destination = selectedDate, stage = "") => `
    <section class="layout-panel" data-drop-day="${destination}" ${stage ? `data-drop-stage="${stage}"` : ""}>
      <header class="layout-panel-heading"><div><h2>${escapeHtml(title)}</h2>${description ? `<p>${escapeHtml(description)}</p>` : ""}</div><span>${items.length}</span></header>
      <div class="add-row">${renderSharedAddTask(destination)}</div>
      ${cards(items, compact)}
    </section>`;
  const sessions = tasks.flatMap(task => task.sessions.filter(session => session.day === selectedDate).map(session => ({...session, task})))
    .sort((a, b) => a.start.localeCompare(b.start));
  const schedule = (title = "Today’s schedule") => `
    <section class="layout-panel layout-schedule"><header class="layout-panel-heading"><div><h2>${escapeHtml(title)}</h2><p>Appointments and reserved attention</p></div></header>
      ${sessions.map(session => `<button class="layout-session" type="button" data-action="schedule-task" data-task-id="${session.task.id}"><small>${escapeHtml(session.start)}–${escapeHtml(session.end)}</small><strong>${escapeHtml(session.task.title)}</strong><span>Edit working session →</span></button>`).join("") || '<p class="empty">No working sessions reserved.</p>'}
      <div class="layout-appointment"><small>10:00–11:30 · Appointment</small><strong>Product demo with Jenn</strong></div>
      <div class="layout-appointment"><small>12:00–13:00 · Break</small><strong>Lunch</strong></div>
      <p class="layout-note">Appointments are illustrative. Click a working session to edit it.</p>
    </section>`;
  const timeline = `<section class="layout-panel layout-timeline"><header class="layout-panel-heading"><div><h2>Attention map</h2><p>Working sessions can move.</p></div></header>${renderCalendarGrid(true)}</section>`;
  const summary = `<header class="layout-overview"><div><p>${escapeHtml(dateLabel(selectedDate, {weekday: "long", month: "long", day: "numeric"}))}</p><h1>${escapeHtml(activeFeature().name)}</h1><p>${escapeHtml(activeFeature().context)}</p></div><div class="layout-metrics"><strong>${remaining.length}<small>tasks remaining</small></strong><strong>${formatDuration(planned)}<small>planned attention</small></strong><strong>${tasks.filter(task => task.done).length}<small>completed</small></strong></div></header>`;
  const note = `<section class="layout-panel layout-reflection"><h2>A note for tomorrow</h2><p>What is worth carrying forward?</p><label for="layout-reflection">Reflection</label><textarea id="layout-reflection" data-layout-note rows="4" placeholder="Leave the work at a good edge…">${escapeHtml(state.layoutNotes?.[selectedDate] || "")}</textarea><small>Saved in this browser as you type.</small></section>`;
  let body;
  if (layout === "flow-lanes") {
    const stages = [
      ["now", "Now", "Work receiving your attention."],
      ["next", "Next", "Ready when space opens."],
      ["later", "Later", "Blocked, finished, or deliberately set aside."]
    ];
    body = `<div class="layout-flow">${stages.map(([stage, title, description]) => {
      const items = tasks.filter(task => (task.done ? "later" : task.layoutStage || (task.status === "blocked" ? "later" : task.status === "active" ? "now" : "next")) === stage);
      return list(title, items, true, description, selectedDate, stage);
    }).join("")}</div>${schedule()}`;
  } else if (layout === "agenda-ribbon") {
    body = `<section class="layout-ribbon" aria-label="Working session ribbon"><header><h2>Today’s rhythm</h2><p>Reserved attention</p></header>${sessions.map(session => `<button type="button" data-action="schedule-task" data-task-id="${session.task.id}"><small>${escapeHtml(session.start)}–${escapeHtml(session.end)}</small><strong>${escapeHtml(session.task.title)}</strong></button>`).join("") || '<p class="empty">No sessions planned.</p>'}</section><div class="layout-columns">${list("Today’s work", tasks)}${note}</div>`;
  } else if (layout === "split-focus-v2") {
    body = `<div class="layout-columns"><div>${list("Chosen for today", chosen, false, "A few things deserve care.")}${list("Other work", rest, true)}</div>${timeline}</div>`;
  } else if (layout === "day-cockpit-v2") {
    const backlog = visibleTasks(state.tasks.filter(task => task.day === "backlog" && !task.done));
    body = `<div class="layout-columns"><div>${list("Work worth tending", chosen, false, "Protect the work, leave some margin.")}${list("Safe to leave alone", [...rest, ...backlog], true, "Other work and the holding tank.", "backlog")}</div><div>${schedule("Protected, not packed")}${note}</div></div>`;
  } else if (layout === "task-led-board") {
    body = `<div class="layout-columns task-led">${list("Today’s work", tasks)}${schedule("Commitments")}</div>`;
  } else if (layout === "day-cockpit") {
    body = `<div class="layout-columns">${list("Today’s work", tasks)}<div>${schedule()}${note}</div></div>`;
  } else {
    body = `<div class="layout-columns ${layout === "current-board-wide" ? "wide-board" : ""}">${list("Today’s work", tasks)}${timeline}</div>`;
  }
  return `<div class="today-layout">${summary}${body}</div>`;
}

function renderTodayOrBoard() {
  const days = view === "today"
    ? [selectedDate]
    : [selectedDate, shiftDate(selectedDate, 1), shiftDate(selectedDate, 2), shiftDate(selectedDate, 3)];
  return `<div class="days">${days.map(dayColumn).join("")}</div>`;
}

function renderCalendarGrid(full = false) {
  const sessions = state.tasks.flatMap((task) => (
    task.sessions
      .filter((session) => session.day === selectedDate)
      .map((session) => ({ ...session, task }))
  ));
  const fixedEvents = [
    { title: "Morning routine", start: "07:00", end: "07:30", className: "routine" },
    { title: "Product demo with Jenn", start: "10:00", end: "11:30", className: "demo" },
    { title: "Lunch", start: "12:00", end: "13:00", className: "lunch" }
  ];
  const sessionBlocks = sessions.map((session) => `
    <button
      class="calendar-event added session-${escapeHtml(session.color)}"
      style="top:${calendarPosition(session.start)}px;height:${Math.max(26, calendarPosition(session.end) - calendarPosition(session.start))}px"
      type="button"
      data-action="open-task"
      data-task-id="${session.task.id}"
    >
      ${escapeHtml(session.task.title)}
      <small>${escapeHtml(session.start)} – ${escapeHtml(session.end)} · working session</small>
    </button>
  `).join("");

  return `
    <div class="calendar-head">
      <small>${escapeHtml(dateLabel(selectedDate, { weekday: "short" }))}</small>
      <strong>${new Date(`${selectedDate}T12:00:00`).getDate()}</strong>
    </div>
    <div class="calendar-grid ${full ? "full-calendar-grid" : ""}" data-drop-session="true">
      ${Array.from({ length: 12 }, (_, index) => `
        <div class="hour"><span>${(index + 6) % 12 || 12} ${index + 6 < 12 ? "AM" : "PM"}</span></div>
      `).join("")}
      ${fixedEvents.map((event) => `
        <div class="calendar-event ${event.className}">
          ${escapeHtml(event.title)}<small>${event.start} – ${event.end}</small>
        </div>
      `).join("")}
      ${sessionBlocks}
      <div class="calendar-now"></div>
    </div>
  `;
}

function renderFullCalendar() {
  return `
    <section class="full-calendar-view">
      ${renderCalendarGrid(true)}
    </section>
  `;
}

function renderFocus() {
  const task = state.tasks
    .filter((candidate) => candidate.day === selectedDate && !candidate.done)
    .sort((first, second) => first.order - second.order)[0];
  if (!task) {
    return `<p class="empty">No remaining tasks for this day.</p>`;
  }
  return `
    <section class="day-column">
      <header class="day-heading">
        <h1>Focus</h1>
        <p>${escapeHtml(task.project)} · ${formatEstimate(task.minutes)} planned</p>
      </header>
      <div class="feature-banner"><span>▱</span><strong>One task at a time</strong><button type="button" data-view="today">Return to Today</button></div>
      ${renderTaskCard(task, 0, { showDescription: true, showSubtasks: true })}
    </section>
  `;
}

function renderCenter() {
  const taskCanvas = $("#task-canvas");
  const layout = activeFeature().layout;
  const layoutActive = Boolean(layout && view === "today");
  taskCanvas.classList.toggle("today-mode", view === "today" || view === "focus");
  $("#workspace").classList.toggle("layout-study", layoutActive);
  taskCanvas.dataset.layout = layoutActive ? layout : "";
  if (layoutActive) {
    taskCanvas.innerHTML = renderTodayLayout(layout);
    return;
  }
  if (view === "calendar") {
    taskCanvas.innerHTML = renderFullCalendar();
  } else if (view === "focus") {
    taskCanvas.innerHTML = renderFocus();
  } else {
    taskCanvas.innerHTML = renderTodayOrBoard();
  }
}

function renderBacklogPanel(groupByHorizon = false) {
  const backlogTasks = visibleTasks(state.tasks.filter((task) => task.day === "backlog" && !task.done));
  if (groupByHorizon) {
    const horizonMeta = [
      ["now", "Now", "Ready to receive attention"],
      ["next", "Next", "Review weekly"],
      ["later", "Later", "Review monthly"]
    ];
    return `
      <section class="panel-content" data-drop-day="backlog">
        <h2>Backlog</h2>
        <p>Horizons organize intention. Deadlines remain attached to tasks.</p>
        ${horizonMeta.map(([horizon, label, cadence]) => {
          const horizonTasks = backlogTasks.filter((task) => task.horizon === horizon);
          return `
            <div class="horizon-group">
              <header><span>${label} · ${horizonTasks.length}</span><small>${cadence}</small></header>
              ${horizonTasks.map((task) => `
                <article class="panel-task">
                  <button type="button" data-action="open-task" data-task-id="${task.id}">
                    <strong>${escapeHtml(task.title)}</strong>
                    <small>${escapeHtml(task.project)} · ${formatEstimate(task.minutes)}</small>
                  </button>
                  <div class="panel-task-actions">
                    ${["now", "next", "later"].filter((value) => value !== horizon).map((value) => `
                      <button type="button" data-action="set-horizon" data-task-id="${task.id}" data-horizon="${value}">${value}</button>
                    `).join("")}
                  </div>
                </article>
              `).join("") || `<p class="empty">No tasks</p>`}
            </div>
          `;
        }).join("")}
      </section>
    `;
  }
  return `
    <section class="panel-content" data-drop-day="backlog">
      <h2>Backlog</h2>
      <p>Drag a task into a day, or use Schedule in its task menu.</p>
      ${backlogTasks.map((task) => `
        <article class="panel-task" draggable="true" data-task-id="${task.id}">
          <button type="button" data-action="open-task" data-task-id="${task.id}">
            <strong>${escapeHtml(task.title)}</strong>
            <small>${escapeHtml(task.project)} · ${formatEstimate(task.minutes)}</small>
          </button>
          <div class="panel-task-actions">
            ${activeFeature().id === "pull"
              ? `<button class="primary-action" type="button" data-action="pull-task" data-task-id="${task.id}">Pull into progress</button>`
              : `<button type="button" data-action="move-task" data-task-id="${task.id}">Schedule</button>`}
          </div>
        </article>
      `).join("") || `<p class="empty">No tasks in the backlog</p>`}
    </section>
  `;
}

function renderDayListPanel() {
  const tasks = visibleTasks(state.tasks.filter((task) => task.day === selectedDate));
  return `
    <section class="panel-content">
      <h2>${selectedDate === TODAY ? "Today" : dateLabel(selectedDate, { weekday: "long" })}</h2>
      <p>${tasks.length} tasks · ${formatDuration(tasks.reduce((sum, task) => sum + task.minutes, 0))} planned</p>
      ${tasks.map((task) => `
        <article class="panel-task" draggable="true" data-task-id="${task.id}">
          <button type="button" data-action="open-task" data-task-id="${task.id}">
            <strong>${escapeHtml(task.title)}</strong>
            <small>${escapeHtml(task.project)} · ${formatEstimate(task.minutes)}${task.deadline ? ` · Due ${deadlineText(task.deadline)}` : ""}</small>
          </button>
          <div class="panel-task-actions">
            <button type="button" data-action="schedule-task" data-task-id="${task.id}">${sessionForDay(task) ? "Edit session" : "Timebox"}</button>
          </div>
        </article>
      `).join("")}
    </section>
  `;
}

function renderProjectsPanel() {
  const projects = [
    ["Primer / Tally", "At risk", 38, "Direction chosen · Oct 16"],
    ["Primer system", "Blocked", 71, "Token v0.2 · Oct 13"],
    ["Client portal", "On track", 84, "Stakeholder review · Oct 12"],
    ["Business admin", "Needs action", 55, "October close · Oct 15"]
  ];
  return `
    <section class="panel-content">
      <h2>Active commitments</h2>
      <p>4 of 5 project slots are in use. Open a project to filter the daily board.</p>
      ${projects.map(([project, health, progress, milestone]) => `
        <article class="project-row">
          <button type="button" data-action="filter-project" data-project="${escapeHtml(project)}">
            <strong>${escapeHtml(project)}</strong>
            <small>${escapeHtml(milestone)}</small>
            <em>${escapeHtml(health)}</em>
          </button>
          <div class="project-progress"><span style="--progress:${progress}%"></span></div>
        </article>
      `).join("")}
      <div class="feature-banner"><span>○</span><strong>One commitment slot remains</strong></div>
    </section>
  `;
}

function renderTriagePanel() {
  const triageItems = state.triage.filter((item) => item.state === "new");
  return `
    <section class="panel-content">
      <h2>Triage</h2>
      <p>Accepting creates an obligation. It does not make the work active.</p>
      ${triageItems.map((item) => `
        <article class="triage-card">
          <span>${escapeHtml(item.source)} · ${escapeHtml(item.project)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <div class="panel-task-actions">
            <button class="primary-action" type="button" data-action="triage-accept" data-triage-id="${item.id}">Accept</button>
            <button type="button" data-action="triage-snooze" data-triage-id="${item.id}">Snooze</button>
            <button type="button" data-action="triage-decline" data-triage-id="${item.id}">Decline</button>
          </div>
        </article>
      `).join("") || `<p class="empty">Triage is clear</p>`}
    </section>
  `;
}

function renderBlockersPanel() {
  const blockedTasks = state.tasks.filter((task) => task.status === "blocked" && !task.done);
  return `
    <section class="panel-content">
      <h2>Blocked work</h2>
      <p>Resolve constraints before starting more work.</p>
      ${blockedTasks.map((task) => `
        <article class="panel-task">
          <button type="button" data-action="open-task" data-task-id="${task.id}">
            <strong>${escapeHtml(task.title)}</strong>
            <small>${escapeHtml(task.project)} · ${formatEstimate(task.minutes)} waiting</small>
          </button>
          <div class="dependency-row"><span>!</span><span>${escapeHtml(task.blockedBy)}</span><button type="button" data-action="unblock-task" data-task-id="${task.id}">Resolve</button></div>
        </article>
      `).join("")}
      <div class="feature-banner"><span>↳</span><strong>20m decision unlocks 1h 45m of work</strong></div>
    </section>
  `;
}

function renderRadarPanel() {
  const riskTasks = state.tasks
    .filter((task) => !task.done && (isDeadlineNear(task) || task.status === "blocked"))
    .sort((first, second) => {
      if (first.status === "blocked" && second.status !== "blocked") {
        return -1;
      }
      return (first.deadline || "9999").localeCompare(second.deadline || "9999");
    });
  return `
    <section class="panel-content">
      <h2>Commitment signals</h2>
      <p>Only work needing a decision appears here.</p>
      ${riskTasks.map((task) => `
        <article class="panel-task">
          <button type="button" data-action="open-task" data-task-id="${task.id}">
            <strong>${escapeHtml(task.title)}</strong>
            <small>${task.status === "blocked" ? `Blocked · ${escapeHtml(task.blockedBy)}` : `Due ${escapeHtml(deadlineText(task.deadline))} · unscheduled`}</small>
          </button>
          <div class="panel-task-actions">
            <button type="button" data-action="${task.status === "blocked" ? "unblock-task" : "schedule-task"}" data-task-id="${task.id}">
              ${task.status === "blocked" ? "Resolve blocker" : "Reserve attention"}
            </button>
          </div>
        </article>
      `).join("")}
      <button type="button" data-action="quiet-signals">Quiet non-critical signals until Monday</button>
    </section>
  `;
}

function renderIntegrationPanel(name) {
  const relevantTasks = state.tasks.filter((task) => task.source.toLowerCase() === name.toLowerCase());
  return `
    <section class="panel-content">
      <h2>${escapeHtml(name)}</h2>
      <p>Connected workspace · tasks remain synced with their source.</p>
      ${relevantTasks.map((task) => `
        <article class="panel-task">
          <button type="button" data-action="open-task" data-task-id="${task.id}">
            <strong>${escapeHtml(task.title)}</strong>
            <small>${escapeHtml(task.project)} · ${displayPlace(task.day)}</small>
          </button>
        </article>
      `).join("") || `<p class="empty">No linked tasks in this demo</p>`}
    </section>
  `;
}

function renderSearchPanel() {
  const query = searchQuery.trim().toLowerCase();
  const tasks = state.tasks.filter((task) => (
    !query
    || task.title.toLowerCase().includes(query)
    || task.project.toLowerCase().includes(query)
  ));
  return `
    <section class="panel-content">
      <h2>Search</h2>
      <p>Find tasks across days, the backlog, and connected tools.</p>
      <input class="panel-search" data-search-input value="${escapeHtml(searchQuery)}" placeholder="Search tasks">
      ${tasks.map((task) => `
        <article class="panel-task">
          <button type="button" data-action="open-task" data-task-id="${task.id}">
            <strong>${escapeHtml(task.title)}</strong>
            <small>${escapeHtml(task.project)} · ${displayPlace(task.day)}</small>
          </button>
        </article>
      `).join("")}
    </section>
  `;
}

function renderObjectivesPanel() {
  return `
    <section class="panel-content">
      <h2>Weekly objectives</h2>
      <p>Three outcomes to keep in view while planning each day.</p>
      <article class="panel-task"><strong>Choose the Tally product direction</strong><small>2 of 4 supporting tasks complete</small></article>
      <article class="panel-task"><strong>Stabilize Primer tokens</strong><small>Blocked by naming decision</small></article>
      <article class="panel-task"><strong>Complete client walkthrough</strong><small>Due Monday</small></article>
    </section>
  `;
}

function renderRightPanel() {
  const content = $("#right-content");
  const rightTitle = $("#right-title");
  const rightLabel = $("#right-label");
  let title = "Panel";
  let html = "";

  if (panel === "calendar") {
    title = "☷ Calendars";
    html = renderCalendarGrid();
  } else if (panel === "daylist") {
    title = "☷ Daily task list";
    html = renderDayListPanel();
  } else if (panel === "backlog") {
    title = "← Backlog";
    html = renderBacklogPanel(false);
  } else if (panel === "horizons") {
    title = "← Backlog";
    html = renderBacklogPanel(true);
  } else if (panel === "projects") {
    title = "ϟ Commitments";
    html = renderProjectsPanel();
  } else if (panel === "triage") {
    title = "⇥ Triage";
    html = renderTriagePanel();
  } else if (panel === "blockers") {
    title = "! Blockers";
    html = renderBlockersPanel();
  } else if (panel === "radar") {
    title = "ϟ Signals";
    html = renderRadarPanel();
  } else if (panel === "search") {
    title = "⌕ Search";
    html = renderSearchPanel();
  } else if (panel === "objectives") {
    title = "ϟ Weekly objectives";
    html = renderObjectivesPanel();
  } else if (panel === "archive") {
    title = "▣ Archive";
    html = `<section class="panel-content"><h2>Archive</h2><p>Completed and archived tasks.</p>${state.tasks.filter((task) => task.done).map((task) => renderTaskCard(task, 0, { showSubtasks: false })).join("") || `<p class="empty">Nothing archived</p>`}</section>`;
  } else {
    const integrationNames = { notion: "Notion", asana: "Asana", linear: "Linear", jira: "Jira" };
    title = integrationNames[panel] || "Panel";
    html = renderIntegrationPanel(title);
  }

  rightTitle.textContent = title;
  rightLabel.textContent = panel === "calendar" ? "" : activeFeature().name;
  content.innerHTML = html;
}

function renderToolbar() {
  const feature = activeFeature();
  $("#date-name").textContent = selectedDate === TODAY ? "Today" : displayPlace(selectedDate);
  $("#return-today").hidden = selectedDate === TODAY;
  $("#feature-context").innerHTML = `<strong>${escapeHtml(feature.name)}</strong> · ${escapeHtml(feature.context)}`;
  const layoutLabels = {
    today: "Daily task list",
    board: "Board",
    calendar: "Calendar",
    focus: "Focus"
  };
  $("#layout-toggle span").textContent = layoutLabels[view] || "View";
  $$(".tally-rail [data-view]").forEach((button) => {
    const isActive = button.dataset.view === view || (button.dataset.view === "today" && view === "calendar");
    button.classList.toggle("selected", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function renderFeatureSwitcher() {
  const select = $("#feature-select");
  if (!select.options.length) {
    select.innerHTML = features.map((feature, index) => (
      `<option value="${feature.id}">${feature.layout ? "Today layout" : "Feature"} · ${escapeHtml(feature.name)}</option>`
    )).join("");
  }
  select.value = activeFeature().id;
  $("#feature-position").textContent = `${String(featureIndex + 1).padStart(2, "0")} / ${features.length}`;
}

function render() {
  document.title = `Tally · ${activeFeature().name}`;
  renderFeatureSwitcher();
  renderToolbar();
  renderCenter();
  renderRightPanel();
  const url = new URL(window.location);
  url.searchParams.set("feature", activeFeature().id);
  history.replaceState({}, "", url);
}

function switchFeature(index) {
  featureIndex = (index + features.length) % features.length;
  const feature = activeFeature();
  view = feature.defaultView;
  panel = feature.defaultPanel;
  channelFilter = "";
  $("#channel-filter").value = "";
  save(false);
  render();
}

function openTaskDialog(mode, task = null, day = selectedDate) {
  dialogMode = mode;
  editingTaskId = task?.id || null;
  const label = $("#task-dialog-label");
  const title = $("#task-dialog-title");
  const body = $("#task-dialog-body");
  const submit = $("#task-submit");
  $(".modal-footer", $("#task-dialog"))?.removeAttribute("hidden");

  if (mode === "add") {
    label.textContent = "Add task";
    title.textContent = day === "backlog" ? "Add to Backlog" : `Add to ${displayPlace(day)}`;
    submit.textContent = "Add task";
    body.innerHTML = `
      <input type="hidden" id="task-day" value="${escapeHtml(day)}">
      <label>Task name<input id="task-name" required maxlength="180" placeholder="What needs to get done?"></label>
      <div class="form-grid">
        <label>Channel<select id="task-channel"><option>product</option><option>client</option><option>admin</option><option>planning</option></select></label>
        <label>Planned minutes<input id="task-minutes" type="number" min="5" max="480" value="30" required></label>
      </div>
      <label>Project<input id="task-project" value="Primer / Tally" maxlength="80"></label>
      <p class="field-note">A planned day controls where the task appears. Add a deadline only when an external constraint exists.</p>
    `;
    $("#task-name").focus();
  } else if (mode === "move") {
    label.textContent = "Schedule task";
    title.textContent = task.title;
    submit.textContent = "Save";
    const dateOptions = [TODAY, shiftDate(TODAY, 1), shiftDate(TODAY, 2), shiftDate(TODAY, 3)];
    body.innerHTML = `
      <label>Plan for<select id="task-destination">${dateOptions.map((date) => `<option value="${date}">${date === TODAY ? "Today · " : ""}${dateLabel(date, { weekday: "short", month: "short", day: "numeric" })}</option>`).join("")}<option value="backlog">Backlog · no planned day</option></select></label>
      <label>What changed? <span class="optional">Optional</span><input id="move-reason" maxlength="180" placeholder="e.g. Waiting for feedback"></label>
      <p class="field-note">Moving the task changes its planned day. Its deadline and working sessions remain separate.</p>
    `;
    $("#task-destination").value = task.day === "backlog" ? selectedDate : task.day;
  } else if (mode === "schedule") {
    const currentSession = sessionForDay(task) || { day: selectedDate, start: "16:00", end: "16:30" };
    label.textContent = "Working session";
    title.textContent = task.title;
    submit.textContent = "Save session";
    body.innerHTML = `
      <div class="form-grid">
        <label>Date<input id="session-day" type="date" value="${escapeHtml(currentSession.day)}"></label>
        <label>Calendar<select id="session-calendar"><option>Work</option><option>Personal</option></select></label>
        <label>Starts<input id="session-start" type="time" value="${escapeHtml(currentSession.start)}"></label>
        <label>Ends<input id="session-end" type="time" value="${escapeHtml(currentSession.end)}"></label>
      </div>
      <p class="field-note">This reserves attention on the calendar. It does not change the task’s deadline.</p>
    `;
  } else if (mode === "edit") {
    label.textContent = `${task.source} task`;
    title.textContent = task.title;
    submit.textContent = "Save changes";
    body.innerHTML = `
      <p class="field-note">${escapeHtml(task.description)}</p>
      ${task.blockedBy ? `<div class="feature-banner alert-banner"><span>!</span><strong>Blocked</strong><span>${escapeHtml(task.blockedBy)}</span></div>` : ""}
      <div class="detail-grid">
        <button type="button" data-action="task-field" data-field="status"><span>Status</span><strong>${escapeHtml(task.status)}</strong></button>
        <button type="button" data-action="task-field" data-field="priority"><span>Priority</span><strong>${escapeHtml(task.priority)}</strong></button>
        <button type="button" data-action="task-field" data-field="deadline"><span>Deadline</span><strong>${escapeHtml(deadlineText(task.deadline))}</strong></button>
        <button type="button" data-action="task-field" data-field="estimate"><span>Planned time</span><strong>${formatEstimate(task.minutes)}</strong></button>
        <button type="button" data-action="move-task" data-task-id="${task.id}"><span>Planned day</span><strong>${escapeHtml(displayPlace(task.day))}</strong></button>
        <button type="button" data-action="schedule-task" data-task-id="${task.id}"><span>Working session</span><strong>${sessionForDay(task) ? "Scheduled" : "None"}</strong></button>
      </div>
      <div class="detail-subtasks">
        <strong>Subtasks · ${(task.checked || []).length}/${task.subtasks.length}</strong>
        ${task.subtasks.map((subtask, index) => `<label><input type="checkbox" data-subtask="${task.id}:${index}" ${(task.checked || []).includes(index) ? "checked" : ""}>${escapeHtml(subtask)}</label>`).join("") || `<span class="field-note">No subtasks</span>`}
      </div>
      <label>Notes<textarea id="task-description">${escapeHtml(task.description)}</textarea></label>
    `;
  } else if (mode === "planning") {
    label.textContent = "Daily planning";
    title.textContent = "Is this a realistic day?";
    submit.textContent = "Finalize plan";
    const dayTasks = state.tasks.filter((candidate) => candidate.day === selectedDate && !candidate.done);
    body.innerHTML = `
      <p class="field-note">${dayTasks.length} tasks · ${formatEstimate(dayTasks.reduce((sum, candidate) => sum + candidate.minutes, 0))} planned.</p>
      <div class="detail-subtasks">
        ${dayTasks.map((candidate) => `<label><input type="checkbox" checked disabled>${escapeHtml(candidate.title)} · ${formatEstimate(candidate.minutes)}</label>`).join("")}
      </div>
      <p class="field-note">Finalize the order, then use working sessions only where reserving time helps.</p>
    `;
  } else if (mode === "shutdown") {
    label.textContent = "Daily shutdown";
    title.textContent = "Set the day down";
    submit.textContent = "Close the day";
    body.innerHTML = `
      <p class="field-note">${state.tasks.filter((candidate) => candidate.day === selectedDate && candidate.done).length} tasks completed. Unfinished work can move without changing its deadline.</p>
      <label>Reflection<textarea id="shutdown-note" placeholder="What is worth carrying forward?"></textarea></label>
    `;
  }

  $("#task-dialog").showModal();
}

function openMenuDialog(label, title, body) {
  $("#menu-dialog-label").textContent = label;
  $("#menu-dialog-title").textContent = title;
  $("#menu-dialog-body").innerHTML = body;
  $("#menu-dialog").showModal();
}

function openTaskMenu(task) {
  openMenuDialog("Task actions", task.title, `
    <div class="modal-actions-list">
      <button type="button" data-action="open-task" data-task-id="${task.id}">Open task details</button>
      <button type="button" data-action="move-task" data-task-id="${task.id}">Move to another day…</button>
      <button type="button" data-action="schedule-task" data-task-id="${task.id}">${sessionForDay(task) ? "Edit working session…" : "Timebox on calendar…"}</button>
      <button type="button" data-action="send-backlog" data-task-id="${task.id}">Move to Backlog</button>
      <button type="button" data-action="duplicate-task" data-task-id="${task.id}">Duplicate task</button>
    </div>
  `);
}

function moveTask(task, destination, reason = "") {
  if (task.day === destination) {
    return;
  }
  task.events.push({
    type: task.day === "backlog" ? "commit" : "move",
    from: task.day,
    to: destination,
    reason,
    at: "Demo action"
  });
  task.day = destination;
  save();
  showToast(destination === "backlog" ? "Moved to Backlog." : `Planned for ${displayPlace(destination)}.`);
}

function reorderPlaylist(taskId, offset) {
  const dayTasks = state.tasks
    .filter((task) => task.day === selectedDate)
    .sort((first, second) => first.order - second.order);
  const currentIndex = dayTasks.findIndex((task) => task.id === Number(taskId));
  const targetIndex = currentIndex + offset;
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= dayTasks.length) {
    return;
  }
  const currentOrder = dayTasks[currentIndex].order;
  dayTasks[currentIndex].order = dayTasks[targetIndex].order;
  dayTasks[targetIndex].order = currentOrder;
  save();
}

function handleFeatureAction(action, target) {
  if (action === "agenda-sort") {
    state.tasks
      .filter((task) => task.day === selectedDate)
      .forEach((task, index) => {
        task.order = task.status === "blocked" ? 0 : isDeadlineNear(task) ? index + 1 : index + 5;
      });
    save();
    showToast("Blocked and deadline-bound work moved to the top.");
  } else if (action === "pull-task") {
    const activeCount = state.tasks.filter((task) => task.status === "active" && !task.done).length;
    if (activeCount >= 3) {
      showToast("WIP limit reached. Finish or set down active work first.");
      return;
    }
    const task = taskById(target.dataset.taskId);
    task.status = "active";
    moveTask(task, selectedDate);
  } else if (action === "set-horizon") {
    const task = taskById(target.dataset.taskId);
    task.horizon = target.dataset.horizon;
    save();
    showToast(`Moved to ${target.dataset.horizon}. Deadline unchanged.`);
  } else if (action.startsWith("triage-")) {
    const item = state.triage.find((candidate) => candidate.id === target.dataset.triageId);
    if (!item) {
      return;
    }
    item.state = action.replace("triage-", "");
    if (item.state === "accept") {
      const nextId = Math.max(...state.tasks.map((task) => task.id)) + 1;
      state.tasks.push({
        id: nextId,
        title: item.title,
        description: item.description,
        project: item.project,
        channel: "product",
        minutes: item.minutes,
        spent: 0,
        day: "backlog",
        done: false,
        status: "inbox",
        priority: "P3",
        deadline: null,
        source: item.source,
        horizon: "next",
        order: nextId,
        subtasks: [],
        checked: [],
        sessions: [],
        events: []
      });
    }
    save();
    showToast({
      accept: "Accepted into Backlog. It is not active yet.",
      snooze: "Snoozed until Monday.",
      decline: "Declined. No obligation was created."
    }[item.state]);
  } else if (action === "unblock-task") {
    const task = taskById(target.dataset.taskId);
    task.status = "ready";
    delete task.blockedBy;
    save();
    showToast("Blocker resolved. The task is ready, not automatically active.");
  } else if (action === "quiet-signals") {
    showToast("Non-critical signals quieted until Monday.");
  } else if (action === "move-up") {
    reorderPlaylist(target.dataset.taskId, -1);
  } else if (action === "move-down") {
    reorderPlaylist(target.dataset.taskId, 1);
  } else if (action === "toggle-playlist") {
    if (playlistTimer) {
      window.clearInterval(playlistTimer);
      playlistTimer = null;
    } else {
      playlistTimer = window.setInterval(() => {
        playlistElapsed += 1;
        if (activeFeature().id === "playlist") {
          renderCenter();
        }
      }, 1000);
    }
    renderCenter();
  }
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button, input[data-action]");
  if (!button) {
    return;
  }
  const action = button.dataset.action;

  if (button.dataset.view) {
    view = button.dataset.view;
    if (view === "today") {
      selectedDate = TODAY;
    }
    render();
    return;
  }
  if (button.dataset.panel) {
    panel = button.dataset.panel;
    $("#workspace").classList.add("mobile-right");
    render();
    return;
  }
  if (button.dataset.panelLink) {
    panel = button.dataset.panelLink;
    $("#workspace").classList.add("mobile-right");
    render();
    return;
  }

  if (action === "previous-feature" || action === "next-feature") {
    switchFeature(featureIndex + (action === "next-feature" ? 1 : -1));

  } else if (action === "previous-day" || action === "next-day") {
    selectedDate = shiftDate(selectedDate, action === "next-day" ? 1 : -1);
    render();
  } else if (action === "return-today") {
    selectedDate = TODAY;
    render();
  } else if (action === "open-date") {
    $("#date-input").value = selectedDate;
    $("#date-dialog").showModal();
  } else if (action === "toggle-layout") {
    const layouts = ["today", "board", "calendar"];
    const currentIndex = layouts.indexOf(view);
    view = layouts[(currentIndex + 1 + layouts.length) % layouts.length];
    panel = view === "calendar" ? "daylist" : "calendar";
    render();
  } else if (action === "calendar-menu") {
    panel = view === "calendar" ? "daylist" : "calendar";
    $("#workspace").classList.remove("mobile-right");
    render();
  } else if (action === "layout-stage") {
    taskById(button.dataset.taskId).layoutStage = button.dataset.stage;
    save();
  } else if (action === "add-task") {
    openTaskDialog("add", null, button.dataset.day || (panel === "backlog" ? "backlog" : selectedDate));
  } else if (action === "open-task") {
    $("#menu-dialog").open && $("#menu-dialog").close();
    openTaskDialog("edit", taskById(button.dataset.taskId));
  } else if (action === "move-task") {
    $("#menu-dialog").open && $("#menu-dialog").close();
    openTaskDialog("move", taskById(button.dataset.taskId));
  } else if (action === "schedule-task") {
    $("#menu-dialog").open && $("#menu-dialog").close();
    openTaskDialog("schedule", taskById(button.dataset.taskId));
  } else if (action === "task-menu") {
    openTaskMenu(taskById(button.dataset.taskId));
  } else if (action === "complete-task") {
    const task = taskById(button.dataset.taskId);
    task.done = !task.done;
    task.events.push({ type: task.done ? "complete" : "reopen", day: task.day, at: "Demo action" });
    save();
    showToast(task.done ? "Task completed." : "Task reopened.");
  } else if (action === "send-backlog") {
    $("#menu-dialog").close();
    moveTask(taskById(button.dataset.taskId), "backlog");
  } else if (action === "duplicate-task") {
    const task = taskById(button.dataset.taskId);
    const clone = structuredClone(task);
    clone.id = Math.max(...state.tasks.map((candidate) => candidate.id)) + 1;
    clone.title = `${task.title} (copy)`;
    clone.done = false;
    clone.sessions = [];
    clone.events = [];
    state.tasks.push(clone);
    $("#menu-dialog").close();
    save();
    showToast("Task duplicated.");
  } else if (action === "planning") {
    openTaskDialog("planning");
  } else if (action === "shutdown") {
    openTaskDialog("shutdown");
  } else if (["highlights", "weekly-planning", "weekly-review"].includes(action)) {
    openMenuDialog("Ritual", button.textContent.trim(), `<p class="field-note">This study keeps Sunsama’s ritual entry points. The active feature changes the workspace, not the ritual navigation.</p>`);
  } else if (action === "workspace-menu") {
    openMenuDialog("Workspace", "Tally", `<div class="modal-actions-list"><button type="button">Settings</button><button type="button">Keyboard shortcuts</button><button type="button">Sign out</button></div>`);
  } else if (action === "about") {
    openMenuDialog("Feature studies", activeFeature().name, `<p class="field-note">This direction adds ${escapeHtml(activeFeature().context.toLowerCase())} to a Sunsama-style workspace. Switch studies from the lower-left selector. Tasks persist across every direction.</p>`);
  } else if (action === "reset") {
    const freshState = seedState();
    state.tasks = freshState.tasks;
    state.triage = freshState.triage;
    state.layoutNotes = {};
    save();
    showToast("Demo restored.");
  } else if (action === "filter-project") {
    const project = button.dataset.project;
    searchQuery = project;
    panel = "search";
    render();
  } else if (action === "task-field" || action === "day-menu") {
    showToast("Field controls are represented in this prototype.");
  } else if (action && [
    "agenda-sort",
    "pull-task",
    "set-horizon",
    "triage-accept",
    "triage-snooze",
    "triage-decline",
    "unblock-task",
    "quiet-signals",
    "move-up",
    "move-down",
    "toggle-playlist"
  ].includes(action)) {
    handleFeatureAction(action, button);
  } else if (button.hasAttribute("data-close")) {
    button.closest("dialog").close();
  }
});

$("#feature-select").addEventListener("change", (event) => {
  switchFeature(features.findIndex((feature) => feature.id === event.target.value));
});

$("#channel-filter").addEventListener("change", (event) => {
  channelFilter = event.target.value;
  render();
});

$("#date-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if ($("#date-input").value) {
    selectedDate = $("#date-input").value;
    $("#date-dialog").close();
    render();
  }
});

$("#task-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (dialogMode === "add") {
    const title = $("#task-name").value.trim();
    if (!title) {
      return;
    }
    const taskDay = $("#task-day").value;
    const nextId = Math.max(...state.tasks.map((task) => task.id)) + 1;
    state.tasks.push({
      id: nextId,
      title,
      description: "",
      project: $("#task-project").value.trim() || "Unassigned",
      channel: $("#task-channel").value,
      minutes: Number($("#task-minutes").value),
      spent: 0,
      day: taskDay,
      done: false,
      status: taskDay === "backlog" ? "inbox" : "ready",
      priority: "P3",
      deadline: null,
      source: "Tally",
      horizon: "next",
      order: nextId,
      subtasks: [],
      checked: [],
      sessions: [],
      events: taskDay === "backlog" ? [] : [{ type: "commit", to: taskDay, at: "Demo action" }]
    });
    showToast(taskDay === "backlog" ? "Task added to Backlog." : `Task added to ${displayPlace(taskDay)}.`);
  } else if (dialogMode === "move") {
    const task = taskById(editingTaskId);
    moveTask(task, $("#task-destination").value, $("#move-reason").value.trim());
  } else if (dialogMode === "schedule") {
    const task = taskById(editingTaskId);
    const sessionDay = $("#session-day").value;
    task.sessions = task.sessions.filter((session) => session.day !== sessionDay);
    task.sessions.push({
      day: sessionDay,
      start: $("#session-start").value,
      end: $("#session-end").value,
      color: "green"
    });
    showToast("Working session saved. Deadline unchanged.");
  } else if (dialogMode === "edit") {
    const task = taskById(editingTaskId);
    task.description = $("#task-description").value.trim();
    showToast("Task updated.");
  } else if (dialogMode === "planning") {
    showToast("Daily plan finalized.");
  } else if (dialogMode === "shutdown") {
    showToast("The day is closed. Unfinished tasks remain visible.");
  }
  $("#task-dialog").close();
  save();
});

document.addEventListener("change", (event) => {
  if (event.target.dataset.subtask) {
    const [taskId, subtaskIndex] = event.target.dataset.subtask.split(":").map(Number);
    const task = taskById(taskId);
    task.checked = (task.checked || []).filter((index) => index !== subtaskIndex);
    if (event.target.checked) {
      task.checked.push(subtaskIndex);
    }
    save();
  }
});

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-layout-note]")) {
    state.layoutNotes ||= {};
    state.layoutNotes[selectedDate] = event.target.value;
    save(false);
  }
  if (event.target.matches("[data-search-input]")) {
    searchQuery = event.target.value;
    renderRightPanel();
    const input = $("[data-search-input]");
    input.focus();
    input.setSelectionRange(searchQuery.length, searchQuery.length);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, textarea, select") || $("dialog[open]")) {
    return;
  }
  if (event.key.toLowerCase() === "h") {
    view = "board";
    render();
  } else if (event.key.toLowerCase() === "t") {
    view = "today";
    selectedDate = TODAY;
    render();
  } else if (event.key.toLowerCase() === "f") {
    view = "focus";
    render();
  } else if (event.key.toLowerCase() === "a") {
    openTaskDialog("add", null, selectedDate);
  } else if (event.key === "<") {
    $(".workbench-study-controls").hidden = !$(".workbench-study-controls").hidden;
  }
});

document.addEventListener("dragstart", (event) => {
  const card = event.target.closest("[data-task-id]");
  if (!card || !card.matches("[draggable='true']")) {
    return;
  }
  draggingTaskId = Number(card.dataset.taskId);
  card.classList.add("dragging");
  event.dataTransfer.setData("text/plain", String(draggingTaskId));
  event.dataTransfer.effectAllowed = "move";
});

document.addEventListener("dragover", (event) => {
  const target = event.target.closest("[data-drop-day], [data-drop-session]");
  if (target && draggingTaskId) {
    event.preventDefault();
    target.classList.add("drag-over");
  }
});

document.addEventListener("dragleave", (event) => {
  const target = event.target.closest("[data-drop-day], [data-drop-session]");
  if (target && !target.contains(event.relatedTarget)) {
    target.classList.remove("drag-over");
  }
});

document.addEventListener("drop", (event) => {
  const target = event.target.closest("[data-drop-day], [data-drop-session]");
  if (!target || !draggingTaskId) {
    return;
  }
  event.preventDefault();
  const task = taskById(draggingTaskId);
  if (target.dataset.dropSession) {
    task.sessions = task.sessions.filter((session) => session.day !== selectedDate);
    task.sessions.push({ day: selectedDate, start: "16:00", end: "16:30", color: "green" });
    showToast("Working session added at 4:00 PM. Deadline unchanged.");
    save();
  } else {
    if (target.dataset.dropStage) task.layoutStage = target.dataset.dropStage;
    if (target.dataset.dropStage && task.day === target.dataset.dropDay) save();
    else moveTask(task, target.dataset.dropDay);
  }
  draggingTaskId = null;
  $$(".drag-over").forEach((element) => element.classList.remove("drag-over"));
});

document.addEventListener("dragend", () => {
  draggingTaskId = null;
  $$(".dragging, .drag-over").forEach((element) => {
    element.classList.remove("dragging", "drag-over");
  });
});

// Adapt the shared shell to this study's existing controls and panel renderer.
taskCardTemplate = $('#workbench-task-template').innerHTML.trim();
addTaskTemplate = $('#workbench-add-template').innerHTML.trim();
$('.tally-demo-bar > span').textContent = 'Today board layouts · Shared Tally pieces · Persistent demo';
$('.demo-tools label').remove();
$('.demo-tools a').href = '../../index.html#board-current-board-wide';
$('[data-tally-reset]').dataset.action = 'reset';
$('button[data-tally-theme]').addEventListener('click', event => {
  const dark = document.documentElement.dataset.tallyTheme !== 'dark';
  document.documentElement.dataset.tallyTheme = dark ? 'dark' : 'light';
  event.currentTarget.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
});
$('[data-board-view="board"]').dataset.view = 'board';
for (const [label, property, value] of [['Tasks', 'view', 'today'], ['Focus', 'view', 'focus'], ['Daily planning', 'action', 'planning'], ['Daily shutdown', 'action', 'shutdown']]) {
  const button = $(`.tally-rail [aria-label="${label}"]`);
  button.disabled = false;
  button.dataset[property] = value;
  if (label === 'Tasks') { button.setAttribute('aria-label', 'Today'); button.title = 'Today'; }
}
const calendar = $('.workbench-right-frame .tally-calendar');
calendar.classList.add('right-panel');
calendar.querySelector('header').classList.add('right-toolbar');
const panelTitle = document.createElement('button');
panelTitle.type = 'button';
panelTitle.id = 'right-title';
panelTitle.dataset.action = 'calendar-menu';
calendar.querySelector('[data-calendar-date]').replaceChildren(panelTitle);
calendar.querySelector('[data-calendar-weekday]').id = 'right-label';
calendar.querySelector('.calendar-note').remove();
calendar.querySelector('.calendar-hours').id = 'right-content';
$$('[data-calendar-toggle]').forEach(button => button.addEventListener('click', () => {
  const frame = $('.workbench-right-frame');
  const visible = !frame.hidden;
  frame.hidden = visible;
  $('#workspace').classList.toggle('right-hidden', visible);
  $$('[data-calendar-toggle]').forEach(control => control.setAttribute('aria-expanded', String(!visible)));
}));
$('input[type="search"]').addEventListener('input', event => { searchQuery = event.target.value; render(); });
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); $('input[type="search"]').focus();
  }
});
render();
