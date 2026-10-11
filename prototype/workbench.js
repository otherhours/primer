const directions = [
  {
    id: "agenda",
    name: "Agenda OS",
    eyebrow: "Curated list",
    thesis: "A decisive daily list with exceptions surfaced before they become problems.",
    tags: ["Low cognitive load", "Task-first", "Guided"],
    bet: "Most people need a trustworthy ordering more than another flexible view builder.",
    risk: "The system’s ordering has to be excellent or the product feels simplistic.",
    prompt: "Would you trust Tally to choose the order?"
  },
  {
    id: "calendar",
    name: "Calendar Fusion",
    eyebrow: "Time + work",
    thesis: "Tasks, deadlines, and attention sessions coexist without pretending they are the same thing.",
    tags: ["Calendar-first", "Scheduling", "Multi-source"],
    bet: "Planning becomes realistic when workload and actual availability share one surface.",
    risk: "Dense calendars can make unscheduled work invisible and reward over-planning.",
    prompt: "Can you tell a deadline from an attention session?"
  },
  {
    id: "table",
    name: "Command Table",
    eyebrow: "Power workspace",
    thesis: "A fast, filterable control surface for people whose real task list is large and messy.",
    tags: ["High density", "Bulk actions", "Custom views"],
    bet: "Calm can come from control and scanability—not only from reducing what is visible.",
    risk: "A spreadsheet-shaped product may lose Tally’s distinctive philosophy.",
    prompt: "Would this remain fast with 2,000 tasks?"
  },
  {
    id: "pull",
    name: "Pull System",
    eyebrow: "WIP-limited board",
    thesis: "Work moves only when capacity opens, while blocked tasks remain impossible to ignore.",
    tags: ["Flow", "WIP limits", "Team-ready"],
    bet: "A visible pull system operationalizes “do fewer things” better than advice does.",
    risk: "Boards are poor at dates, long lists, and tasks that cross several contexts.",
    prompt: "Does the limit help—or merely get in the way?"
  },
  {
    id: "portfolio",
    name: "Project Console",
    eyebrow: "Commitment-level",
    thesis: "Daily execution stays connected to project health, milestones, and neglected obligations.",
    tags: ["Projects", "Milestones", "Cross-work"],
    bet: "Task choices improve when the user sees which larger commitment each action advances.",
    risk: "Project administration can become heavier than the work itself.",
    prompt: "Can you spot the neglected commitment in five seconds?"
  },
  {
    id: "horizons",
    name: "Time Horizons",
    eyebrow: "Now / next / later",
    thesis: "Flexible intentions and fixed constraints are arranged on separate planning horizons.",
    tags: ["Deadline-aware", "Flexible", "Long-range"],
    bet: "People reason about horizons more naturally than they reason about priority numbers.",
    risk: "Ambiguous buckets can become a polite place for work to stagnate.",
    prompt: "Where does work go when “next” keeps slipping?"
  },
  {
    id: "triage",
    name: "Triage Desk",
    eyebrow: "Inbox-first",
    thesis: "Every incoming obligation is accepted, clarified, delegated, deferred, or declined.",
    tags: ["Capture", "Integrations", "Decisions"],
    bet: "The true pain is not doing tasks—it is continuously deciding what deserves commitment.",
    risk: "A daily triage ritual can become another inbox that demands maintenance.",
    prompt: "Does every incoming item have an honest exit?"
  },
  {
    id: "dependencies",
    name: "Blocker Map",
    eyebrow: "Dependency-first",
    thesis: "The workbench organizes around what can move and what is preventing progress.",
    tags: ["Dependencies", "Risk", "Complex work"],
    bet: "For meaningful projects, resolving constraints matters more than ranking isolated tasks.",
    risk: "Dependency management is excessive for simple personal tasks.",
    prompt: "Does this reveal the next useful move?"
  },
  {
    id: "playlist",
    name: "Daily Playlist",
    eyebrow: "Sequence-first",
    thesis: "An ordered queue provides direction while letting actual work expand or contract naturally.",
    tags: ["Execution", "Estimates", "Low friction"],
    bet: "A flexible sequence is more resilient than a fully timeboxed calendar.",
    risk: "Meetings and hard deadlines can disrupt the queue without a strong replanning model.",
    prompt: "Would the queue survive an unexpected two-hour task?"
  },
  {
    id: "radar",
    name: "Commitment Radar",
    eyebrow: "Risk-first",
    thesis: "The workbench continuously exposes deadline risk, overload, and unattended commitments.",
    tags: ["Proactive", "Constraints", "Decision support"],
    bet: "The best planner prevents quiet failures instead of celebrating completed checkboxes.",
    risk: "Risk signals can create anxiety if they are noisy, moralizing, or hard to dismiss.",
    prompt: "Does this create clarity or anxiety?"
  }
];

const tasks = [
  {
    id: 24,
    key: "TAL-24",
    title: "Shape the Tally interaction model",
    project: "Primer / Tally",
    status: "active",
    priority: "P1",
    estimate: 120,
    spent: 74,
    deadline: "Oct 14",
    schedule: "9:30–11:30",
    context: "Deep work",
    source: "Tally",
    notes: "Resolve how commitments, tasks, deadlines, and attention sessions relate.",
    subtasks: ["Map core objects", "Prototype scheduling", "Stress-test recurring work"],
    completedSubtasks: 1
  },
  {
    id: 31,
    key: "PRI-31",
    title: "Fix semantic token aliases",
    project: "Primer system",
    status: "blocked",
    priority: "P1",
    estimate: 45,
    spent: 20,
    deadline: "Today",
    schedule: null,
    context: "Code",
    source: "GitHub",
    blocker: "Waiting on dark-theme naming decision",
    notes: "Three aliases resolve to deprecated palette values.",
    subtasks: ["Audit aliases", "Update generator", "Refresh snapshots"],
    completedSubtasks: 1
  },
  {
    id: 18,
    key: "CP-18",
    title: "Prepare client portal walkthrough",
    project: "Client portal",
    status: "ready",
    priority: "P1",
    estimate: 90,
    spent: 0,
    deadline: "Mon, Oct 12",
    schedule: "2:00–3:00",
    context: "Presentation",
    source: "Linear",
    notes: "Demo permissions, invoice review, and the new onboarding sequence.",
    subtasks: ["Clean demo data", "Record fallback", "Send agenda", "Test permissions", "Rehearse"],
    completedSubtasks: 3
  },
  {
    id: 42,
    key: "GH-42",
    title: "Review accessibility pull request",
    project: "Primer system",
    status: "inbox",
    priority: "P2",
    estimate: 30,
    spent: 0,
    deadline: "Oct 13",
    schedule: null,
    context: "Review",
    source: "GitHub",
    notes: "Review focus restoration and reduced-motion coverage.",
    subtasks: ["Read diff", "Run keyboard path", "Leave review"],
    completedSubtasks: 0
  },
  {
    id: 7,
    key: "ADM-7",
    title: "Send monthly invoices",
    project: "Business admin",
    status: "ready",
    priority: "P2",
    estimate: 20,
    spent: 0,
    deadline: "Today",
    schedule: "4:10–4:30",
    context: "Admin",
    source: "Recurring",
    recurrence: "Monthly on the 10th",
    notes: "Three invoices. Confirm purchase-order number for Northwind.",
    subtasks: ["Northwind", "Acme", "Fabrikam"],
    completedSubtasks: 0
  },
  {
    id: 9,
    key: "PER-9",
    title: "Book a dentist appointment",
    project: "Personal",
    status: "holding",
    priority: "P3",
    estimate: 10,
    spent: 0,
    deadline: null,
    schedule: null,
    context: "Phone",
    source: "Tally",
    notes: "Prefer Tuesday or Thursday morning.",
    subtasks: [],
    completedSubtasks: 0
  },
  {
    id: 36,
    key: "TAL-36",
    title: "Run accessibility audit",
    project: "Primer / Tally",
    status: "blocked",
    priority: "P2",
    estimate: 60,
    spent: 0,
    deadline: "Oct 16",
    schedule: null,
    context: "Test",
    source: "Tally",
    blocker: "Prototype navigation must settle first",
    notes: "Keyboard, screen-reader structure, zoom, contrast, and reduced motion.",
    subtasks: ["Keyboard path", "VoiceOver pass", "200% zoom", "Contrast"],
    completedSubtasks: 0
  },
  {
    id: 28,
    key: "TAL-28",
    title: "Write the Tally product principles",
    project: "Primer / Tally",
    status: "holding",
    priority: "P2",
    estimate: 90,
    spent: 0,
    deadline: "Oct 20",
    schedule: null,
    context: "Writing",
    source: "Notion",
    notes: "Turn the current philosophy into product-level decision rules.",
    subtasks: ["Draft", "Add counterexamples", "Edit"],
    completedSubtasks: 0
  },
  {
    id: 11,
    key: "CAL-11",
    title: "Weekly project review",
    project: "Planning",
    status: "ready",
    priority: "P2",
    estimate: 30,
    spent: 0,
    deadline: null,
    schedule: "3:30–4:00",
    context: "Review",
    source: "Recurring",
    recurrence: "Every Saturday",
    notes: "Review active commitments, blocked work, and next week’s hard constraints.",
    subtasks: ["Active commitments", "Blocked work", "Upcoming deadlines"],
    completedSubtasks: 0
  },
  {
    id: 13,
    key: "OPS-13",
    title: "Renew tally.so domain",
    project: "Business admin",
    status: "ready",
    priority: "P1",
    estimate: 10,
    spent: 0,
    deadline: "Oct 12",
    schedule: null,
    context: "Admin",
    source: "Email",
    notes: "Hard deadline. Confirm auto-renewal payment method before submitting.",
    subtasks: ["Check payment method", "Renew", "Save receipt"],
    completedSubtasks: 0
  },
  {
    id: 51,
    key: "RES-51",
    title: "Synthesize planner research notes",
    project: "Primer / Tally",
    status: "inbox",
    priority: "P3",
    estimate: 60,
    spent: 0,
    deadline: null,
    schedule: null,
    context: "Research",
    source: "Readwise",
    notes: "Twenty-seven highlights imported from six sources.",
    subtasks: ["Cluster patterns", "Extract tensions", "Link evidence"],
    completedSubtasks: 0
  }
];

const state = {
  activeDirection: 0,
  completedTaskIds: new Set(),
  selectedTaskId: null,
  searchQuery: ""
};

const directionNav = document.querySelector("#direction-nav");
const prototypeRoot = document.querySelector("#prototype-root");
const directionCount = document.querySelector("#direction-count");
const directionTitle = document.querySelector("#direction-title");
const directionThesis = document.querySelector("#direction-thesis");
const directionTags = document.querySelector("#direction-tags");
const productBet = document.querySelector("#product-bet");
const productRisk = document.querySelector("#product-risk");
const comparisonPrompt = document.querySelector("#comparison-prompt");
const notesPanel = document.querySelector("#notes-panel");
const taskDialog = document.querySelector("#task-dialog");
const taskDrawer = document.querySelector("#task-drawer");
const drawerKey = document.querySelector("#drawer-key");
const drawerContent = document.querySelector("#drawer-content");
const toast = document.querySelector(".toast");
let toastTimeout = null;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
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
  return tasks.find((task) => task.id === Number(taskId));
}

function visibleTasks() {
  const query = state.searchQuery.trim().toLowerCase();
  if (!query) {
    return tasks;
  }
  return tasks.filter((task) => (
    task.title.toLowerCase().includes(query)
    || task.project.toLowerCase().includes(query)
    || task.key.toLowerCase().includes(query)
    || task.context.toLowerCase().includes(query)
  ));
}

function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function statusLabel(task) {
  const labels = {
    active: "In progress",
    blocked: "Blocked",
    ready: "Ready",
    inbox: "Inbox",
    holding: "Holding"
  };
  return labels[task.status] || task.status;
}

function taskCheck(task) {
  const isCompleted = state.completedTaskIds.has(task.id);
  return `
    <button
      class="task-check ${isCompleted ? "checked" : ""}"
      type="button"
      data-action="toggle-task"
      data-task-id="${task.id}"
      aria-label="${isCompleted ? "Mark incomplete" : "Complete task"}"
    >${isCompleted ? "✓" : ""}</button>
  `;
}

function utilitySidebar(active = "Today") {
  const items = [
    ["⌂", "Today", "6"],
    ["⇥", "Inbox", "3"],
    ["▦", "Upcoming", ""],
    ["◇", "Projects", "4"],
    ["◌", "Holding", "12"]
  ];
  return `
    <aside class="app-sidebar">
      <div class="app-brand">
        <img src="../packages/brand/src/reference/tally.svg" alt="">
        <strong>Tally</strong>
      </div>
      <button class="quick-capture" type="button" data-action="open-add"><span>＋</span> Capture <kbd>Q</kbd></button>
      <nav>
        ${items.map(([icon, label, count]) => `
          <button class="${label === active ? "active" : ""}" type="button" data-action="utility-nav" data-label="${label}">
            <span>${icon}</span>${label}${count ? `<em>${count}</em>` : ""}
          </button>
        `).join("")}
      </nav>
      <div class="sidebar-section">
        <span>Active commitments</span>
        <button type="button"><i class="dot apricot"></i>Tally direction <em>2/5</em></button>
        <button type="button"><i class="dot sage"></i>Primer system <em>3/4</em></button>
        <button type="button"><i class="dot violet"></i>Client portal <em>1/3</em></button>
      </div>
      <div class="capacity-card">
        <span>Commitment capacity</span>
        <div><i></i><i></i><i></i><i class="open"></i></div>
        <small>1 slot remains</small>
      </div>
    </aside>
  `;
}

function appTopbar(title, subtitle, options = {}) {
  return `
    <header class="app-topbar">
      <div>
        <span>${escapeHtml(subtitle)}</span>
        <h2>${escapeHtml(title)}</h2>
      </div>
      <div class="app-topbar-actions">
        <label class="app-search">
          <span>⌕</span>
          <input data-role="task-search" value="${escapeHtml(state.searchQuery)}" placeholder="Search tasks">
          <kbd>/</kbd>
        </label>
        ${options.extra || ""}
        <button class="avatar-button" type="button">HG</button>
      </div>
    </header>
  `;
}

function taskRow(task, options = {}) {
  const isCompleted = state.completedTaskIds.has(task.id);
  const metadata = [
    options.showKey ? task.key : null,
    task.project,
    task.deadline ? `Due ${task.deadline}` : null,
    options.showSource ? task.source : null
  ].filter(Boolean);
  return `
    <article class="task-row ${isCompleted ? "completed" : ""} ${task.status === "blocked" ? "blocked" : ""}" data-task-id="${task.id}">
      ${taskCheck(task)}
      <button class="task-row-main" type="button" data-action="open-task" data-task-id="${task.id}">
        <strong>${escapeHtml(task.title)}</strong>
        <span>${metadata.map(escapeHtml).join(" · ")}</span>
      </button>
      ${task.blocker ? `<span class="blocker-pill">! ${escapeHtml(task.blocker)}</span>` : ""}
      ${task.recurrence ? `<span class="recurring-pill">↻ ${escapeHtml(task.recurrence)}</span>` : ""}
      <span class="estimate-pill">${formatEstimate(task.estimate)}</span>
      ${task.schedule ? `<span class="schedule-pill">${escapeHtml(task.schedule)}</span>` : ""}
      <button class="row-menu" type="button" data-action="row-menu" aria-label="Task actions">•••</button>
    </article>
  `;
}

function renderAgenda() {
  const filteredTasks = visibleTasks();
  const urgent = filteredTasks.filter((task) => ["Today", "Oct 12"].includes(task.deadline));
  const blockedOutsideUrgent = filteredTasks.filter((task) => (
    task.status === "blocked" && !urgent.includes(task)
  ));
  const scheduled = filteredTasks.filter((task) => task.schedule && !urgent.includes(task));
  const available = filteredTasks.filter((task) => task.status === "ready" && !task.schedule && !urgent.includes(task));
  return `
    <div class="prototype-app direction-agenda">
      ${utilitySidebar()}
      <div class="app-workspace">
        ${appTopbar("Today", "Saturday, October 10", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Plan day</button>`
        })}
        <div class="agenda-summary">
          <div><span>Planned attention</span><strong>3h 15m</strong><small>of 5h available</small></div>
          <div><span>Hard deadlines</span><strong>3</strong><small>2 need action today</small></div>
          <div><span>Active commitments</span><strong>3 / 4</strong><small>one slot remains</small></div>
          <div class="summary-message"><span>◎</span><p><strong>Today is feasible.</strong> One blocked task needs a decision before noon.</p></div>
        </div>
        <div class="agenda-grid">
          <main>
            <section class="task-section alert-section">
              <header><div><span>Needs attention</span><strong>${urgent.length + 1}</strong></div><button type="button" data-action="view-message">Resolve all</button></header>
              ${urgent.map((task) => taskRow(task)).join("")}
              ${blockedOutsideUrgent.slice(0, 1).map((task) => taskRow(task)).join("")}
            </section>
            <section class="task-section">
              <header><div><span>On your agenda</span><strong>${scheduled.length}</strong></div><button type="button" data-action="view-message">Reorder</button></header>
              ${scheduled.map((task) => taskRow(task)).join("")}
            </section>
            <section class="task-section quiet-section">
              <header><div><span>Available if there’s room</span><strong>${available.length}</strong></div><button type="button" data-action="view-message">View holding tank</button></header>
              ${available.map((task) => taskRow(task)).join("") || `<div class="empty-row">Nothing else needs to be pulled forward.</div>`}
            </section>
          </main>
          <aside class="agenda-aside">
            <span class="aside-label">Attention plan</span>
            <div class="mini-timeline">
              <span>9 AM</span><div class="mini-block deep"><strong>Tally interaction model</strong><small>9:30–11:30</small></div>
              <span>12 PM</span><div class="mini-block meeting"><strong>Lunch with Mira</strong><small>1:00–1:30</small></div>
              <span>2 PM</span><div class="mini-block work"><strong>Client walkthrough</strong><small>2:00–3:00</small></div>
              <span>4 PM</span><div class="mini-block admin"><strong>Invoices</strong><small>4:10–4:30</small></div>
            </div>
            <button class="aside-button" type="button" data-action="view-message">Open calendar</button>
          </aside>
        </div>
      </div>
    </div>
  `;
}

function renderCalendar() {
  const unscheduled = visibleTasks().filter((task) => !task.schedule && task.status !== "holding");
  return `
    <div class="prototype-app direction-calendar">
      ${utilitySidebar("Upcoming")}
      <div class="app-workspace">
        ${appTopbar("Plan", "October 10–16", {
          extra: `<div class="segmented"><button class="active" type="button">Day</button><button type="button" data-action="view-message">Week</button></div>`
        })}
        <div class="calendar-workbench">
          <aside class="task-queue">
            <header><div><span>Unscheduled</span><strong>${unscheduled.length} tasks</strong></div><button type="button" data-action="view-message">Filter</button></header>
            <div class="queue-warning"><span>!</span><p><strong>2 deadlines at risk</strong>3h 15m of work has no reserved attention.</p></div>
            ${unscheduled.map((task) => `
              <article class="queue-card" draggable="true" data-task-id="${task.id}">
                <button type="button" data-action="open-task" data-task-id="${task.id}">
                  <span><i class="priority ${task.priority.toLowerCase()}"></i>${escapeHtml(task.project)}</span>
                  <strong>${escapeHtml(task.title)}</strong>
                  <small>${formatEstimate(task.estimate)}${task.deadline ? ` · Due ${escapeHtml(task.deadline)}` : ""}</small>
                </button>
                <span class="drag-grip">⠿</span>
              </article>
            `).join("")}
          </aside>
          <section class="full-calendar">
            <header>
              <button type="button" data-action="view-message">‹</button>
              <strong>Saturday, October 10</strong>
              <button type="button" data-action="view-message">›</button>
              <span>Deadlines <i></i></span>
              <span>Attention <i></i></span>
              <span>Events <i></i></span>
            </header>
            <div class="deadline-ribbon">
              <span>Hard constraints</span>
              <button type="button" data-action="open-task" data-task-id="31"><b>Today</b> Token aliases</button>
              <button type="button" data-action="open-task" data-task-id="7"><b>Today</b> Monthly invoices</button>
              <button type="button" data-action="open-task" data-task-id="13"><b>Oct 12</b> Domain renewal</button>
            </div>
            <div class="calendar-body">
              <div class="hour-labels">${["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM"].map((hour) => `<span>${hour}</span>`).join("")}</div>
              <div class="calendar-canvas">
                <div class="cal-block routine" style="--top: 4%; --height: 7%"><small>8:15</small><strong>Review + triage</strong></div>
                <button class="cal-block attention" style="--top: 16%; --height: 20%" type="button" data-action="open-task" data-task-id="24"><small>9:30–11:30 · Attention</small><strong>Shape Tally interaction model</strong><span>Estimate 2h · session 2 of 3</span></button>
                <div class="cal-block event" style="--top: 51%; --height: 8%"><small>1:00–1:30 · Event</small><strong>Lunch with Mira</strong></div>
                <button class="cal-block attention second" style="--top: 63%; --height: 11%" type="button" data-action="open-task" data-task-id="18"><small>2:00–3:00 · Attention</small><strong>Client walkthrough</strong></button>
                <button class="cal-block admin" style="--top: 87%; --height: 6%" type="button" data-action="open-task" data-task-id="7"><small>4:10–4:30</small><strong>Invoices</strong></button>
                <div class="current-time"><span>10:42</span></div>
              </div>
            </div>
          </section>
          <aside class="calendar-inspector">
            <span class="aside-label">Plan health</span>
            <div class="health-ring"><strong>64%</strong><span>capacity used</span></div>
            <dl>
              <div><dt>Meetings</dt><dd>30m</dd></div>
              <div><dt>Focused work</dt><dd>3h</dd></div>
              <div><dt>Admin</dt><dd>20m</dd></div>
              <div><dt>Margin</dt><dd>1h 40m</dd></div>
            </dl>
            <p>Attention sessions can move. Three deadlines cannot.</p>
            <button class="aside-button" type="button" data-action="view-message">Draft a plan</button>
          </aside>
        </div>
      </div>
    </div>
  `;
}

function renderTable() {
  const filteredTasks = visibleTasks();
  return `
    <div class="prototype-app direction-table">
      ${utilitySidebar()}
      <div class="app-workspace">
        ${appTopbar("All work", `${filteredTasks.length} visible tasks`, {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Display</button><button class="subtle-action" type="button" data-action="view-message">Filter 3</button>`
        })}
        <div class="view-tabs">
          <button class="active" type="button">My work <span>${filteredTasks.length}</span></button>
          <button type="button" data-action="view-message">Deadline risk <span>3</span></button>
          <button type="button" data-action="view-message">Unscheduled <span>5</span></button>
          <button type="button" data-action="view-message">Blocked <span>2</span></button>
          <button type="button" data-action="view-message">＋ Save view</button>
        </div>
        <div class="bulk-bar">
          <label><input type="checkbox" data-action="select-all"> Select all</label>
          <span>Group: <strong>None</strong></span>
          <span>Order: <strong>Deadline ↑</strong></span>
          <button type="button" data-action="view-message">Fields 8</button>
        </div>
        <div class="task-table">
          <div class="table-row table-head">
            <span></span><span>Task</span><span>Status</span><span>Project</span><span>Deadline</span><span>Attention</span><span>Estimate</span><span>Source</span>
          </div>
          ${filteredTasks.map((task) => `
            <div class="table-row ${state.completedTaskIds.has(task.id) ? "completed" : ""}" data-task-id="${task.id}">
              <label><input type="checkbox" data-select-task="${task.id}"></label>
              <button class="table-title" type="button" data-action="open-task" data-task-id="${task.id}">
                <i class="priority ${task.priority.toLowerCase()}"></i>
                <span><strong>${escapeHtml(task.title)}</strong><small>${task.key} · ${escapeHtml(task.context)}</small></span>
              </button>
              <button class="status-cell ${task.status}" type="button" data-action="view-message">${statusLabel(task)}</button>
              <span>${escapeHtml(task.project)}</span>
              <span class="${task.deadline === "Today" ? "deadline-today" : ""}">${task.deadline ? escapeHtml(task.deadline) : "—"}</span>
              <span>${task.schedule ? escapeHtml(task.schedule) : "Unscheduled"}</span>
              <span>${formatEstimate(task.estimate)}</span>
              <span class="source-cell">${escapeHtml(task.source)}</span>
            </div>
          `).join("")}
        </div>
        <footer class="table-footer"><span>${filteredTasks.length} tasks · 9h 25m estimated</span><span>Last synced 19 seconds ago</span></footer>
      </div>
    </div>
  `;
}

function boardCard(task) {
  return `
    <article class="board-card ${task.status === "blocked" ? "is-blocked" : ""}" data-task-id="${task.id}">
      <button type="button" data-action="open-task" data-task-id="${task.id}">
        <span><i class="priority ${task.priority.toLowerCase()}"></i>${task.key}<em>${formatEstimate(task.estimate)}</em></span>
        <strong>${escapeHtml(task.title)}</strong>
        <small>${escapeHtml(task.project)}</small>
        ${task.deadline ? `<b>Due ${escapeHtml(task.deadline)}</b>` : ""}
        ${task.blocker ? `<p>! ${escapeHtml(task.blocker)}</p>` : ""}
      </button>
    </article>
  `;
}

function renderPull() {
  const filteredTasks = visibleTasks();
  const groups = [
    ["Inbox", "inbox", 4],
    ["Ready", "ready", 5],
    ["In progress", "active", 3],
    ["Blocked", "blocked", 2],
    ["Holding", "holding", 12]
  ];
  return `
    <div class="prototype-app direction-pull">
      ${utilitySidebar("Projects")}
      <div class="app-workspace">
        ${appTopbar("Work flow", "Personal pull system", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Group by status</button>`
        })}
        <div class="board-toolbar">
          <div class="board-health"><span>WIP</span><strong>1 of 3 active</strong><div><i></i><i></i><i></i></div></div>
          <p><span>◎</span><strong>Flow rule:</strong> Finish, unblock, or deliberately set down work before pulling more.</p>
          <button type="button" data-action="view-message">Edit limits</button>
        </div>
        <div class="pull-board">
          ${groups.map(([label, status, limit]) => {
            const groupTasks = filteredTasks.filter((task) => task.status === status);
            return `
              <section class="board-column ${status}">
                <header><span>${label}<em>${groupTasks.length}</em></span><small>Limit ${limit}</small></header>
                <div class="limit-track">${Array.from({ length: limit }, (_, index) => `<i class="${index < groupTasks.length ? "used" : ""}"></i>`).join("")}</div>
                <div class="board-stack">
                  ${groupTasks.map(boardCard).join("")}
                  ${status === "active" ? `<button class="pull-slot" type="button" data-action="view-message">＋ Pull one task</button>` : ""}
                </div>
              </section>
            `;
          }).join("")}
        </div>
        <footer class="board-footer">
          <span><i class="dot apricot"></i> Deadline within 48h</span>
          <span><i class="dot red"></i> Blocked</span>
          <span>Drag cards to change status · Limits remain enforced</span>
        </footer>
      </div>
    </div>
  `;
}

function renderPortfolio() {
  const projectData = [
    { name: "Primer / Tally", health: "At risk", progress: 38, milestone: "Direction chosen", date: "Oct 16", active: "Tally interaction model", neglected: "2 days" },
    { name: "Primer system", health: "Blocked", progress: 71, milestone: "Token v0.2", date: "Oct 13", active: "Semantic token aliases", neglected: "Today" },
    { name: "Client portal", health: "On track", progress: 84, milestone: "Stakeholder review", date: "Oct 12", active: "Client walkthrough", neglected: "Today" },
    { name: "Business admin", health: "Needs action", progress: 55, milestone: "October close", date: "Oct 15", active: "Monthly invoices", neglected: "5 days" }
  ];
  return `
    <div class="prototype-app direction-portfolio">
      ${utilitySidebar("Projects")}
      <div class="app-workspace">
        ${appTopbar("Commitments", "4 active · 1 slot open", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Quarter view</button>`
        })}
        <div class="portfolio-kpis">
          <div><span>Active projects</span><strong>4</strong><small>limit 5</small></div>
          <div><span>Milestones this week</span><strong>3</strong><small>1 at risk</small></div>
          <div><span>Blocked attention</span><strong>1h 45m</strong><small>across 2 projects</small></div>
          <div class="portfolio-guidance"><span>↗</span><p>Primer system needs a decision before more Tally work is pulled.</p></div>
        </div>
        <section class="portfolio-table">
          <header class="portfolio-row"><span>Commitment</span><span>Health</span><span>Progress</span><span>Next milestone</span><span>Current edge</span><span>Last attention</span></header>
          ${projectData.map((project, index) => `
            <article class="portfolio-row">
              <button class="project-name" type="button" data-action="view-message"><i class="project-mark mark-${index + 1}"></i><span><strong>${project.name}</strong><small>${index + 2} open tasks · ${index === 0 ? "2 blocked" : "1 blocked"}</small></span></button>
              <span><em class="health ${project.health.toLowerCase().replaceAll(" ", "-")}">${project.health}</em></span>
              <span class="progress-cell"><span><i style="--progress: ${project.progress}%"></i></span><small>${project.progress}%</small></span>
              <span><strong>${project.milestone}</strong><small>${project.date}</small></span>
              <button type="button" data-action="open-task" data-task-id="${[24, 31, 18, 7][index]}"><strong>${project.active}</strong><small>Open task →</small></button>
              <span><strong>${project.neglected}</strong><small>${index === 0 ? "3h 20m invested" : "attention logged"}</small></span>
            </article>
          `).join("")}
        </section>
        <div class="portfolio-bottom">
          <section><header><span>Cross-project constraints</span><strong>3</strong></header>
            <div><b>01</b><p><strong>Token naming blocks the accessibility audit</strong><span>Primer system → Tally · decision needed</span></p><button type="button" data-action="open-task" data-task-id="31">Open</button></div>
            <div><b>02</b><p><strong>Client walkthrough has incomplete demo data</strong><span>Client portal · 3 of 5 subtasks complete</span></p><button type="button" data-action="open-task" data-task-id="18">Open</button></div>
          </section>
          <aside><span>Open commitment slot</span><h3>Choose slowly.</h3><p>New work will share attention with four active projects and three deadlines this week.</p><button type="button" data-action="view-message">Review holding tank</button></aside>
        </div>
      </div>
    </div>
  `;
}

function horizonCard(task, tone = "") {
  return `
    <article class="horizon-card ${tone}">
      ${taskCheck(task)}
      <button type="button" data-action="open-task" data-task-id="${task.id}">
        <span>${escapeHtml(task.project)}<em>${formatEstimate(task.estimate)}</em></span>
        <strong>${escapeHtml(task.title)}</strong>
        <small>${task.deadline ? `Deadline ${escapeHtml(task.deadline)}` : "No fixed deadline"}${task.schedule ? ` · attention ${escapeHtml(task.schedule)}` : ""}</small>
      </button>
    </article>
  `;
}

function renderHorizons() {
  const filteredTasks = visibleTasks();
  const fixed = filteredTasks.filter((task) => task.deadline);
  const now = filteredTasks.filter((task) => task.status === "active" || task.schedule);
  const next = filteredTasks.filter((task) => task.status === "ready" && !task.schedule);
  const later = filteredTasks.filter((task) => task.status === "holding" || task.status === "inbox");
  return `
    <div class="prototype-app direction-horizons">
      ${utilitySidebar()}
      <div class="app-workspace">
        ${appTopbar("Horizons", "Intentions move. Constraints don’t.", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Review horizon rules</button>`
        })}
        <section class="constraint-strip">
          <header><span>Fixed constraints</span><small>Deadlines are not scheduling suggestions</small></header>
          <div>
            ${fixed.slice(0, 5).map((task) => `
              <button type="button" data-action="open-task" data-task-id="${task.id}">
                <span>${escapeHtml(task.deadline)}</span><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.project)}</small>
              </button>
            `).join("")}
          </div>
        </section>
        <div class="horizon-grid">
          <section class="horizon-column now"><header><div><span>Now</span><strong>Receiving attention</strong></div><em>${now.length} / 3</em></header>${now.slice(0, 4).map((task) => horizonCard(task)).join("")}<button class="horizon-add" type="button" data-action="view-message">＋ One open slot</button></section>
          <section class="horizon-column next"><header><div><span>Next</span><strong>Ready when space opens</strong></div><em>${next.length}</em></header>${next.map((task) => horizonCard(task)).join("")}</section>
          <section class="horizon-column later"><header><div><span>Later</span><strong>Kept, not committed</strong></div><em>${later.length}</em></header>${later.map((task) => horizonCard(task)).join("")}</section>
        </div>
        <footer class="horizon-footer"><span>Review cadence</span><strong>Now daily · Next weekly · Later monthly</strong><button type="button" data-action="view-message">Run weekly review →</button></footer>
      </div>
    </div>
  `;
}

function triageCard(task, index) {
  return `
    <article class="triage-card ${index === 0 ? "selected" : ""}" data-task-id="${task.id}">
      <button class="triage-main" type="button" data-action="open-task" data-task-id="${task.id}">
        <span><i class="source-icon">${task.source.slice(0, 1)}</i>${escapeHtml(task.source)}<small>${index * 7 + 2}m ago</small></span>
        <strong>${escapeHtml(task.title)}</strong>
        <p>${escapeHtml(task.notes)}</p>
        <footer><em>${escapeHtml(task.project)}</em><em>${formatEstimate(task.estimate)}</em>${task.deadline ? `<em>Due ${escapeHtml(task.deadline)}</em>` : ""}</footer>
      </button>
      <div class="triage-actions">
        <button type="button" data-action="triage-accept" data-task-id="${task.id}">Accept</button>
        <button type="button" data-action="triage-snooze" data-task-id="${task.id}">Snooze</button>
        <button type="button" data-action="triage-decline" data-task-id="${task.id}">Decline</button>
      </div>
    </article>
  `;
}

function renderTriage() {
  const incoming = visibleTasks().filter((task) => ["inbox", "ready"].includes(task.status)).slice(0, 6);
  return `
    <div class="prototype-app direction-triage">
      ${utilitySidebar("Inbox")}
      <div class="app-workspace">
        ${appTopbar("Triage", "3 new · 7 clarified today", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Rules</button>`
        })}
        <div class="triage-layout">
          <section class="triage-list">
            <header><div><span>Incoming work</span><strong>Decide what this deserves</strong></div><div class="segmented"><button class="active" type="button">New</button><button type="button" data-action="view-message">Snoozed</button></div></header>
            <div class="triage-principle"><span>↳</span><p>Accepting creates an obligation. Scheduling only reserves attention.</p></div>
            ${incoming.map(triageCard).join("")}
          </section>
          <aside class="triage-detail">
            <span class="detail-source"><i>G</i> Imported from GitHub · 2m ago</span>
            <h3>Review accessibility pull request</h3>
            <p>Review focus restoration and reduced-motion coverage before the next catalog release.</p>
            <div class="decision-grid">
              <label>Destination<select><option>Primer system</option><option>Holding tank</option></select></label>
              <label>Commitment<select><option>Not active</option><option>Make active</option></select></label>
              <label>Deadline<input value="Oct 13"></label>
              <label>Estimate<select><option>30 minutes</option><option>45 minutes</option></select></label>
            </div>
            <div class="triage-context">
              <span>Related context</span>
              <button type="button" data-action="view-message"><strong>PR #184</strong><small>fix: restore focus after modal close</small></button>
              <button type="button" data-action="open-task" data-task-id="31"><strong>PRI-31</strong><small>Fix semantic token aliases</small></button>
            </div>
            <div class="detail-actions"><button type="button" data-action="triage-decline">Decline</button><button type="button" data-action="triage-snooze">Snooze</button><button class="primary" type="button" data-action="triage-accept">Accept task</button></div>
          </aside>
        </div>
      </div>
    </div>
  `;
}

function renderDependencies() {
  return `
    <div class="prototype-app direction-dependencies">
      ${utilitySidebar("Projects")}
      <div class="app-workspace">
        ${appTopbar("Blocker map", "Primer / Tally", {
          extra: `<div class="segmented"><button class="active" type="button">Map</button><button type="button" data-action="view-message">List</button></div>`
        })}
        <div class="dependency-alert">
          <span>!</span><p><strong>The critical path is blocked.</strong> A naming decision is holding 2 tasks and 2h 15m of estimated work.</p><button type="button" data-action="open-task" data-task-id="31">Resolve blocker</button>
        </div>
        <div class="dependency-layout">
          <section class="dependency-map">
            <div class="map-stage stage-inputs"><span>Inputs</span>
              <article class="dep-node done"><small>PRI-22 · Done</small><strong>Audit token usage</strong><em>✓</em></article>
              <article class="dep-node active"><small>TAL-24 · Active</small><strong>Shape interaction model</strong><em>74m logged</em></article>
            </div>
            <div class="map-connectors"><i></i><i></i><i></i></div>
            <div class="map-stage stage-gate"><span>Decision gate</span>
              <article class="dep-node blocked"><small>PRI-31 · Blocked</small><strong>Choose semantic naming</strong><p>Waiting on dark-theme naming decision</p><button type="button" data-action="open-task" data-task-id="31">Open decision →</button></article>
            </div>
            <div class="map-connectors split"><i></i><i></i><i></i></div>
            <div class="map-stage stage-outputs"><span>Unlocked next</span>
              <article class="dep-node waiting"><small>TAL-36 · Waiting</small><strong>Run accessibility audit</strong><em>~ 60m</em></article>
              <article class="dep-node waiting"><small>PRI-44 · Waiting</small><strong>Refresh catalog snapshots</strong><em>~ 45m</em></article>
            </div>
          </section>
          <aside class="blocker-aside">
            <span class="aside-label">Constraint queue</span>
            <div class="constraint-stat"><strong>2</strong><span>open blockers</span></div>
            <div class="constraint-stat"><strong>3h</strong><span>work waiting</span></div>
            <section><span>Most useful next move</span><h3>Decide the alias vocabulary</h3><p>A 20-minute decision unlocks two projects. More execution elsewhere will not shorten this path.</p><button type="button" data-action="view-message">Reserve 20m now</button></section>
            <section class="secondary-constraint"><span>External blocker</span><strong>Client demo data</strong><small>Waiting on Northwind account</small></section>
          </aside>
        </div>
      </div>
    </div>
  `;
}

function playlistItem(task, index, active = false) {
  return `
    <article class="playlist-item ${active ? "active" : ""} ${state.completedTaskIds.has(task.id) ? "completed" : ""}">
      <span class="playlist-index">${String(index + 1).padStart(2, "0")}</span>
      ${taskCheck(task)}
      <button type="button" data-action="open-task" data-task-id="${task.id}">
        <span>${escapeHtml(task.project)}${task.deadline ? ` · due ${escapeHtml(task.deadline)}` : ""}</span>
        <strong>${escapeHtml(task.title)}</strong>
      </button>
      <span class="playlist-time"><strong>${formatEstimate(task.estimate)}</strong><small>${active ? "74m elapsed" : task.context}</small></span>
      <button class="row-menu" type="button" data-action="row-menu">•••</button>
    </article>
  `;
}

function renderPlaylist() {
  const orderedIds = [24, 31, 18, 11, 7];
  const orderedTasks = orderedIds.map(taskById).filter(Boolean);
  return `
    <div class="prototype-app direction-playlist">
      ${utilitySidebar()}
      <div class="app-workspace">
        ${appTopbar("Today’s playlist", "Saturday, October 10", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Replan</button>`
        })}
        <div class="playlist-summary">
          <div><span>5 tasks</span><strong>4h 35m estimated</strong><small>Sequence, not a promise</small></div>
          <div class="playlist-progress"><span><i style="--playlist-progress: 27%"></i></span><small>1h 14m invested · 3h 21m estimated remains</small></div>
          <button type="button" data-action="view-message">Finish by 4:45 <span>if estimates hold</span></button>
        </div>
        <div class="playlist-layout">
          <section class="playlist-main">
            <header><span>Work in this order</span><small>Drag to reorder · meetings stay fixed</small></header>
            ${orderedTasks.map((task, index) => playlistItem(task, index, index === 0)).join("")}
            <button class="playlist-add" type="button" data-action="open-add">＋ Add from holding tank</button>
          </section>
          <aside class="now-card">
            <span class="now-label">Now playing</span>
            <small>Primer / Tally · Deep work</small>
            <h3>Shape the Tally interaction model</h3>
            <p>Resolve how commitments, tasks, deadlines, and attention sessions relate.</p>
            <div class="elapsed"><strong>1:14:22</strong><span>elapsed</span></div>
            <div class="quality-bar"><span>Quality marker</span><p>Can someone distinguish a deadline from an attention session without explanation?</p></div>
            <div class="now-actions"><button type="button" data-action="view-message">Pause</button><button type="button" data-action="toggle-task" data-task-id="24">Finish task</button></div>
            <footer><span>Estimated ~ 2h</span><strong>No countdown</strong></footer>
          </aside>
          <aside class="playlist-calendar">
            <span class="aside-label">Fixed events</span>
            <div><span>1:00</span><p><strong>Lunch with Mira</strong><small>30m · Personal</small></p></div>
            <div><span>5:30</span><p><strong>Leave for dinner</strong><small>Hard stop</small></p></div>
            <p class="calendar-note">The playlist flows around fixed events. Tasks do not become late when the sequence changes.</p>
          </aside>
        </div>
      </div>
    </div>
  `;
}

function renderRadar() {
  const risks = [
    { id: 31, level: "critical", label: "Critical", reason: "Due today · blocked" },
    { id: 7, level: "high", label: "High", reason: "Due today · 20m unscheduled" },
    { id: 13, level: "high", label: "High", reason: "Hard deadline in 2 days" },
    { id: 18, level: "medium", label: "Watch", reason: "2 subtasks incomplete" },
    { id: 36, level: "medium", label: "Watch", reason: "Blocked by PRI-31" }
  ];
  return `
    <div class="prototype-app direction-radar">
      ${utilitySidebar()}
      <div class="app-workspace">
        ${appTopbar("Commitment radar", "Saturday, October 10 · updated now", {
          extra: `<button class="subtle-action" type="button" data-action="view-message">Tune signals</button>`
        })}
        <div class="radar-topline">
          <div><span>Overall load</span><strong>Manageable</strong><small>64% of available attention planned</small></div>
          <div class="radar-alert-count"><strong>2</strong><span>need a decision today</span></div>
          <div><span>Unattended work</span><strong>3 items</strong><small>oldest untouched for 5 days</small></div>
          <div><span>Deadline exposure</span><strong>3h 15m</strong><small>before Monday</small></div>
        </div>
        <div class="radar-layout">
          <section class="risk-list">
            <header><div><span>Signals</span><strong>Ordered by consequence</strong></div><button type="button" data-action="view-message">Why these?</button></header>
            ${risks.map((risk) => {
              const task = taskById(risk.id);
              return `
                <article class="risk-row ${risk.level}">
                  <span class="risk-level">${risk.label}</span>
                  <button type="button" data-action="open-task" data-task-id="${task.id}"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.project)} · ${escapeHtml(risk.reason)}</small></button>
                  <span>${formatEstimate(task.estimate)}</span>
                  <button type="button" data-action="view-message">Resolve →</button>
                </article>
              `;
            }).join("")}
          </section>
          <section class="radar-visual">
            <header><span>Attention × consequence</span><small>Tasks farther out need review</small></header>
            <div class="quadrant">
              <span class="axis axis-y">Consequence →</span><span class="axis axis-x">Time unattended →</span>
              <button class="radar-dot dot-critical" style="--x: 78%; --y: 18%" type="button" data-action="open-task" data-task-id="31"><span>PRI-31</span></button>
              <button class="radar-dot dot-high" style="--x: 58%; --y: 28%" type="button" data-action="open-task" data-task-id="13"><span>OPS-13</span></button>
              <button class="radar-dot dot-high" style="--x: 39%; --y: 34%" type="button" data-action="open-task" data-task-id="7"><span>ADM-7</span></button>
              <button class="radar-dot dot-medium" style="--x: 62%; --y: 61%" type="button" data-action="open-task" data-task-id="18"><span>CP-18</span></button>
              <button class="radar-dot dot-low" style="--x: 28%; --y: 72%" type="button" data-action="open-task" data-task-id="28"><span>TAL-28</span></button>
            </div>
          </section>
          <aside class="radar-actions">
            <span class="aside-label">Smallest useful moves</span>
            <article><span>01 · 20 minutes</span><strong>Resolve token naming</strong><p>Unblocks 2 tasks and removes today’s critical signal.</p><button type="button" data-action="view-message">Reserve 11:30</button></article>
            <article><span>02 · 10 minutes</span><strong>Renew tally.so</strong><p>Remove a hard external deadline before the weekend ends.</p><button type="button" data-action="view-message">Do now</button></article>
            <button class="mute-signals" type="button" data-action="view-message">Quiet non-critical signals until Monday</button>
          </aside>
        </div>
      </div>
    </div>
  `;
}

const renderers = {
  agenda: renderAgenda,
  calendar: renderCalendar,
  table: renderTable,
  pull: renderPull,
  portfolio: renderPortfolio,
  horizons: renderHorizons,
  triage: renderTriage,
  dependencies: renderDependencies,
  playlist: renderPlaylist,
  radar: renderRadar
};

function renderNavigation() {
  directionNav.innerHTML = directions.map((direction, index) => `
    <button
      class="${index === state.activeDirection ? "active" : ""}"
      type="button"
      data-direction-index="${index}"
      ${index === state.activeDirection ? 'aria-current="page"' : ""}
    >
      <span>${String(index + 1).padStart(2, "0")}</span>
      <div><strong>${direction.name}</strong><small>${direction.eyebrow}</small></div>
      <i>→</i>
    </button>
  `).join("");
}

function renderActiveDirection() {
  const direction = directions[state.activeDirection];
  directionCount.textContent = `Direction ${String(state.activeDirection + 1).padStart(2, "0")} / ${directions.length}`;
  directionTitle.textContent = direction.name;
  directionThesis.textContent = direction.thesis;
  directionTags.innerHTML = direction.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
  productBet.textContent = direction.bet;
  productRisk.textContent = direction.risk;
  comparisonPrompt.textContent = direction.prompt;
  prototypeRoot.innerHTML = renderers[direction.id]();
  prototypeRoot.className = `prototype-root is-${direction.id}`;
  renderNavigation();
  history.replaceState(null, "", `#${direction.id}`);
  document.querySelector(".prototype-frame").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function moveDirection(offset) {
  state.activeDirection = (
    state.activeDirection + offset + directions.length
  ) % directions.length;
  state.searchQuery = "";
  renderActiveDirection();
}

function openTaskDrawer(taskId) {
  const task = taskById(taskId);
  if (!task) {
    return;
  }
  state.selectedTaskId = task.id;
  drawerKey.textContent = task.key;
  drawerContent.innerHTML = `
    <span class="drawer-project">${escapeHtml(task.project)}</span>
    <h2>${escapeHtml(task.title)}</h2>
    <p class="drawer-notes">${escapeHtml(task.notes)}</p>
    ${task.blocker ? `<div class="drawer-blocker"><span>!</span><p><strong>Blocked</strong>${escapeHtml(task.blocker)}</p></div>` : ""}
    <div class="drawer-fields">
      <button type="button" data-action="view-message"><span>Status</span><strong>${statusLabel(task)}</strong></button>
      <button type="button" data-action="view-message"><span>Priority</span><strong>${task.priority}</strong></button>
      <button type="button" data-action="view-message"><span>Deadline</span><strong>${task.deadline || "None"}</strong></button>
      <button type="button" data-action="view-message"><span>Estimate</span><strong>${formatEstimate(task.estimate)}</strong></button>
      <button type="button" data-action="view-message"><span>Attention</span><strong>${task.schedule || "Unscheduled"}</strong></button>
      <button type="button" data-action="view-message"><span>Source</span><strong>${escapeHtml(task.source)}</strong></button>
    </div>
    <section class="drawer-subtasks">
      <header><span>Subtasks</span><strong>${task.completedSubtasks} / ${task.subtasks.length}</strong></header>
      ${task.subtasks.length ? task.subtasks.map((subtask, index) => `
        <label><input type="checkbox" ${index < task.completedSubtasks ? "checked" : ""}><span>${escapeHtml(subtask)}</span></label>
      `).join("") : `<p>No subtasks</p>`}
      <button type="button" data-action="view-message">＋ Add subtask</button>
    </section>
    <section class="drawer-relationship">
      <span>Planning semantics</span>
      <div><b>Deadline</b><p>${task.deadline || "No external constraint"}</p></div>
      <div><b>Attention session</b><p>${task.schedule || "Not reserved yet"}</p></div>
      <small>Moving attention never changes the deadline.</small>
    </section>
    <div class="drawer-actions">
      <button type="button" data-action="view-message">•••</button>
      <button type="button" data-action="view-message">Schedule attention</button>
      <button class="primary" type="button" data-action="toggle-task" data-task-id="${task.id}">${state.completedTaskIds.has(task.id) ? "Reopen task" : "Complete task"}</button>
    </div>
  `;
  taskDrawer.classList.add("open");
  taskDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
}

function closeTaskDrawer() {
  taskDrawer.classList.remove("open");
  taskDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
  state.selectedTaskId = null;
}

function toggleTask(taskId) {
  const numericTaskId = Number(taskId);
  if (state.completedTaskIds.has(numericTaskId)) {
    state.completedTaskIds.delete(numericTaskId);
    showToast("Task reopened.");
  } else {
    state.completedTaskIds.add(numericTaskId);
    showToast("Task completed. The estimate remains planning history, not a score.");
  }
  renderActiveDirection();
  if (state.selectedTaskId === numericTaskId) {
    openTaskDrawer(numericTaskId);
  }
}

document.addEventListener("click", (event) => {
  const directionButton = event.target.closest("[data-direction-index]");
  if (directionButton) {
    state.activeDirection = Number(directionButton.dataset.directionIndex);
    state.searchQuery = "";
    renderActiveDirection();
    return;
  }

  const actionTarget = event.target.closest("[data-action]");
  if (!actionTarget) {
    return;
  }
  const action = actionTarget.dataset.action;
  if (action === "previous-direction") {
    moveDirection(-1);
  } else if (action === "next-direction") {
    moveDirection(1);
  } else if (action === "toggle-notes") {
    notesPanel.hidden = !notesPanel.hidden;
  } else if (action === "open-add") {
    taskDialog.showModal();
    window.setTimeout(() => document.querySelector("#new-task-title").focus(), 0);
  } else if (action === "open-task") {
    openTaskDrawer(actionTarget.dataset.taskId);
  } else if (action === "close-drawer") {
    closeTaskDrawer();
  } else if (action === "toggle-task") {
    toggleTask(actionTarget.dataset.taskId);
  } else if (action.startsWith("triage-")) {
    const messages = {
      "triage-accept": "Accepted into the project. It has not been made active.",
      "triage-snooze": "Snoozed until its context changes.",
      "triage-decline": "Declined. Not every request becomes an obligation."
    };
    showToast(messages[action]);
  } else if (action === "utility-nav") {
    showToast(`${actionTarget.dataset.label} is represented here but outside this one-page study.`);
  } else if (action === "row-menu") {
    showToast("Task actions: schedule, move, duplicate, delegate, or archive.");
  } else if (action === "view-message") {
    showToast("Interaction represented for comparison; underlying task state is shared.");
  }
});

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-role='task-search']")) {
    const cursorPosition = event.target.selectionStart;
    state.searchQuery = event.target.value;
    const activeDirectionId = directions[state.activeDirection].id;
    prototypeRoot.innerHTML = renderers[activeDirectionId]();
    const searchInput = document.querySelector("[data-role='task-search']");
    searchInput.focus();
    searchInput.setSelectionRange(cursorPosition, cursorPosition);
  }
});

taskDialog.addEventListener("close", () => {
  if (taskDialog.returnValue !== "default") {
    return;
  }
  const form = taskDialog.querySelector("form");
  const formData = new FormData(form);
  const title = String(formData.get("title") || "").trim();
  if (!title) {
    return;
  }
  const nextId = Math.max(...tasks.map((task) => task.id)) + 1;
  tasks.unshift({
    id: nextId,
    key: `IN-${nextId}`,
    title,
    project: String(formData.get("project")),
    status: "inbox",
    priority: "P3",
    estimate: Number(formData.get("estimate")),
    spent: 0,
    deadline: null,
    schedule: null,
    context: "Unsorted",
    source: "Tally",
    notes: "Captured without additional organization.",
    subtasks: [],
    completedSubtasks: 0
  });
  form.reset();
  renderActiveDirection();
  showToast("Captured in Inbox. No false priority or deadline was invented.");
});

document.addEventListener("keydown", (event) => {
  const isEditing = event.target.matches("input, textarea, select");
  if (event.key === "Escape" && taskDrawer.classList.contains("open")) {
    closeTaskDrawer();
    return;
  }
  if (isEditing || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveDirection(1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    moveDirection(-1);
  } else if (event.key === "q") {
    taskDialog.showModal();
  } else if (event.key === "/") {
    event.preventDefault();
    document.querySelector("[data-role='task-search']")?.focus();
  }
});

window.addEventListener("hashchange", () => {
  const directionIndex = directions.findIndex((direction) => (
    direction.id === window.location.hash.slice(1)
  ));
  if (directionIndex >= 0 && directionIndex !== state.activeDirection) {
    state.activeDirection = directionIndex;
    state.searchQuery = "";
    renderActiveDirection();
  }
});

const hashDirectionIndex = directions.findIndex((direction) => direction.id === window.location.hash.slice(1));
if (hashDirectionIndex >= 0) {
  state.activeDirection = hashDirectionIndex;
}
renderActiveDirection();
