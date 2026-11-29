(() => {
  "use strict";

  const Engine = window.TrackerEngine;

  const STORAGE_KEYS = {
    assignments: "deadline-tracker-assignments-v3",
    session: "deadline-tracker-session-v1",
    theme: "deadline-tracker-theme-v1",
    consent: "deadline-tracker-consent-v1",
    weights: "deadline-tracker-weights-v1",
    importBackup: "deadline-tracker-import-backup-v1",
    planSettings: "deadline-tracker-plan-v1",
    dismissed: "deadline-tracker-dismissed-v1",
    bandwidth: "deadline-tracker-low-bandwidth-v1"
  };

  const DEFAULT_WEIGHTS = { urgency: 50, importance: 30, workload: 20 };
  const SORT_ORDER = ["recommended", "due", "priority", "title"];
  const SORT_LABELS = { recommended: "Recommended", due: "Due date", priority: "Priority", title: "Title" };

  const today = startOfDay(new Date());
  let assignments = loadJSON(STORAGE_KEYS.assignments, null);
  if (!Array.isArray(assignments)) assignments = clone(MOCK_ASSIGNMENTS);

  let currentUser = null;
  let role = null;
  let activeFilter = "all";
  let searchQuery = "";
  let sortMode = "recommended";
  let activeRoute = "dashboard";
  let activeSubjectId = null;
  let calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = toISODate(today);
  let toastTimer;
  let listLimit = 20;
  let toastUndoAction = null;

  let consent = loadJSON(STORAGE_KEYS.consent, null);
  if (!consent || typeof consent !== "object" || Array.isArray(consent)) consent = {};
  let priorityWeights = normalizeWeights(loadJSON(STORAGE_KEYS.weights, null));
  let planSettings = normalizePlanSettings(loadJSON(STORAGE_KEYS.planSettings, null));
  let dismissedScores = new Set((loadJSON(STORAGE_KEYS.dismissed, []) || []).filter((id) => typeof id === "string"));
  let lowBandwidth = loadJSON(STORAGE_KEYS.bandwidth, false) === true;
  let resourceQuery = "";
  let resourceType = "all";
  let resourceSubject = "all";
  let planLoading = false;
  let resourceLoading = false;
  let planRenderTimer = null;
  let resourceRenderTimer = null;

  const knownAssignmentIds = new Set(assignments.map((assignment) => assignment.id));
  dismissedScores = new Set([...dismissedScores].filter((id) => knownAssignmentIds.has(id)));

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const subjectGrid = $("#subject-grid");
  const assignmentList = $("#assignment-list");
  const assignmentEmpty = $("#assignment-empty");
  const assignmentForm = $("#assignment-form");
  const assignmentDialog = $("#assignment-dialog");
  const submissionForm = $("#submission-form");
  const submissionDialog = $("#submission-dialog");
  const globalSearch = $("#global-search");
  const assignmentSearch = $("#assignment-search");
  const subjectSearch = $("#subject-search");
  const notificationPanel = $("#notification-panel");
  const notificationButton = $("#notification-button");
  const sidebar = $("#sidebar");
  const sidebarOverlay = $("#sidebar-overlay");
  const menuToggle = $("#menu-toggle");
  const themeToggle = $("#theme-toggle");
  const loginPage = $("#login-page");
  const loginForm = $("#login-form");
  const loginError = $("#login-error");
  const loginIdentifier = $("#login-identifier");
  const loginPassword = $("#login-password");
  const appShell = $("#app-shell");

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // In-memory actions still work if browser storage is unavailable.
    }
  }

  function removeStoredValue(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      // Authentication can still end for the current page.
    }
  }

  function getStoredUser() {
    const session = loadJSON(STORAGE_KEYS.session, null);
    if (!session || typeof session.userId !== "string" || typeof session.role !== "string") return null;
    const user = MOCK_USERS.find((account) => account.id === session.userId);
    return user && user.role === session.role
      ? { id: user.id, role: user.role, displayName: user.displayName, shortName: user.shortName, username: user.username }
      : null;
  }

  function setLoginError(message) {
    loginError.textContent = message;
    loginError.hidden = !message;
    loginIdentifier.setAttribute("aria-invalid", String(Boolean(message)));
    loginPassword.setAttribute("aria-invalid", String(Boolean(message)));
  }

  function signIn(identifier, password) {
    const normalizedIdentifier = identifier.trim().toLowerCase();
    const user = MOCK_USERS.find((account) => (
      (account.username.toLowerCase() === normalizedIdentifier || account.email.toLowerCase() === normalizedIdentifier)
      && account.password === password
    ));

    if (!user) {
      setLoginError("The username or password is incorrect. Please enter a valid username and password.");
      loginPassword.focus();
      loginPassword.select();
      return;
    }

    currentUser = { id: user.id, role: user.role, displayName: user.displayName, shortName: user.shortName, username: user.username };
    role = user.role;
    saveJSON(STORAGE_KEYS.session, { userId: user.id, role: user.role });
    removeStoredValue("deadline-tracker-role-v2");
    setLoginError("");
    loginForm.reset();
    showWorkspace();
  }

  function showWorkspace() {
    if (!currentUser) return showLogin();
    loginPage.hidden = true;
    loginPage.inert = true;
    appShell.hidden = false;
    appShell.inert = false;
    document.body.classList.add("is-authenticated");
    closeSidebar();
    renderAll();
    normalizeHash();
    applyHashRoute();
    $("#page-title").focus({ preventScroll: true });
  }

  function showLogin() {
    currentUser = null;
    role = null;
    loginPage.hidden = false;
    loginPage.inert = false;
    appShell.hidden = true;
    appShell.inert = true;
    document.body.classList.remove("is-authenticated");
    document.body.classList.remove("route-dashboard");
    document.body.classList.remove("route-assignments");
    document.body.classList.remove("role-admin");
    document.body.classList.remove("role-advisor");
    document.body.style.overflow = "";
    window.scrollTo({ top: 0, behavior: "auto" });
    window.setTimeout(() => loginIdentifier.focus(), 30);
  }

  function logout() {
    [assignmentDialog, submissionDialog].forEach((dialog) => {
      if (dialog.open) dialog.close();
    });
    closeNotifications();
    removeStoredValue(STORAGE_KEYS.session);
    showLogin();
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!loginForm.reportValidity()) return;
    signIn(loginIdentifier.value, loginPassword.value);
  });

  [loginIdentifier, loginPassword].forEach((input) => {
    input.addEventListener("input", () => setLoginError(""));
  });

  $$("[data-demo-role]").forEach((button) => {
    button.addEventListener("click", () => {
      const account = MOCK_USERS.find((user) => user.role === button.dataset.demoRole);
      if (!account) return;
      loginIdentifier.value = account.username;
      loginPassword.value = account.password;
      setLoginError("");
      loginForm.requestSubmit();
    });
  });

  $("#password-toggle").addEventListener("click", () => {
    const showPassword = loginPassword.type === "password";
    loginPassword.type = showPassword ? "text" : "password";
    $("#password-toggle").setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
    $("#password-toggle").setAttribute("aria-pressed", String(showPassword));
    $("#password-toggle-icon").setAttribute("href", showPassword ? "#icon-eye-off" : "#icon-eye");
    loginPassword.focus();
  });

  $("#logout-button").addEventListener("click", logout);

  // Treat entered text as text, never as markup.
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function addDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
  }

  function toISODate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function parseISODate(value) {
    return new Date(`${value}T00:00:00`);
  }

  function daysUntil(value) {
    return Engine.daysUntil(value, today);
  }

  function isOverdue(assignment) {
    return assignment.status !== "completed" && daysUntil(assignment.dueDate) < 0;
  }

  function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
    return new Intl.DateTimeFormat("en-GB", options).format(parseISODate(value));
  }

  function showToast(message, undoAction = null) {
    $("#toast-message").textContent = message;
    toastUndoAction = typeof undoAction === "function" ? undoAction : null;
    $("#toast-undo").hidden = !toastUndoAction;
    $("#toast").classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, toastUndoAction ? 8000 : 2800);
  }

  function hideToast() {
    $("#toast").classList.remove("is-visible");
    toastUndoAction = null;
    $("#toast-undo").hidden = true;
  }

  $("#toast-undo").addEventListener("click", () => {
    const action = toastUndoAction;
    if (!action) return;
    hideToast();
    action();
  });

  function getSubject(id) {
    return MOCK_SUBJECTS.find((subject) => subject.id === id);
  }

  function statusLabel(status) {
    return {
      pending: "Pending",
      "in-progress": "In progress",
      submitted: "Submitted",
      completed: "Completed"
    }[status] || "Pending";
  }

  function getDueMeta(assignment) {
    if (assignment.status === "completed") {
      return { label: "Completed", detail: formatDate(assignment.dueDate, { day: "numeric", month: "short" }), className: "" };
    }

    const days = daysUntil(assignment.dueDate);
    if (days < 0) {
      const amount = Math.abs(days);
      return { label: `${amount} day${amount === 1 ? "" : "s"} overdue`, detail: formatDate(assignment.dueDate, { day: "numeric", month: "short" }), className: "due-overdue" };
    }
    if (days === 0) return { label: "Due today", detail: formatDate(assignment.dueDate, { day: "numeric", month: "short" }), className: "due-today" };
    if (days === 1) return { label: "Due tomorrow", detail: formatDate(assignment.dueDate, { day: "numeric", month: "short" }), className: "due-soon" };
    if (days <= 7) return { label: `Due in ${days} days`, detail: formatDate(assignment.dueDate, { day: "numeric", month: "short" }), className: "due-soon" };
    return { label: formatDate(assignment.dueDate, { day: "numeric", month: "short" }), detail: formatDate(assignment.dueDate, { year: "numeric" }), className: "" };
  }

  function getSubjectMeta(subjectId) {
    const subjectAssignments = assignments.filter((assignment) => assignment.subjectId === subjectId);
    const open = subjectAssignments.filter((assignment) => assignment.status !== "completed");
    const overdue = open.filter(isOverdue).length;
    const nearest = open.sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    return { total: subjectAssignments.length, open: open.length, overdue, nearest };
  }

  function normalizeWeights(value) {
    return Engine.normalizeWeights(value);
  }

  function isDefaultWeights() {
    return Object.keys(DEFAULT_WEIGHTS).every((key) => priorityWeights[key] === DEFAULT_WEIGHTS[key]);
  }

  function normalizePlanSettings(value) {
    return Engine.normalizePlanSettings(value);
  }

  function scoreAssignment(assignment) {
    return Engine.scoreAssignment(assignment, { weights: priorityWeights, today, assignments });
  }

  function getStudents() {
    return MOCK_USERS.filter((account) => account.role === "user");
  }

  function hasSharedProgress(studentId) {
    return Boolean(consent[studentId] && consent[studentId].granted);
  }

  function consentUpdatedLabel(studentId) {
    const entry = consent[studentId];
    if (!entry || !entry.updatedAt) return "";
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(entry.updatedAt));
  }

  function isActionable(assignment) {
    return assignment.status === "pending" || assignment.status === "in-progress";
  }

  function getVisibleAssignments(scope = null) {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const groupOf = (assignment) => (isActionable(assignment) ? 0 : assignment.status === "submitted" ? 1 : 2);
    const visible = assignments
      .filter((assignment) => {
        if (scope && assignment.subjectId !== scope) return false;
        const matchesFilter = activeFilter === "all" || assignment.status === activeFilter;
        const subject = getSubject(assignment.subjectId);
        const text = `${assignment.title} ${assignment.notes} ${subject ? subject.name : ""}`.toLowerCase();
        return matchesFilter && text.includes(searchQuery.toLowerCase());
      });

    if (sortMode === "recommended") {
      const scores = new Map(visible.map((assignment) => [assignment.id, scoreAssignment(assignment).score]));
      return visible.sort((a, b) => (groupOf(a) - groupOf(b)) || (scores.get(b.id) - scores.get(a.id)) || a.dueDate.localeCompare(b.dueDate));
    }

    return visible.sort((a, b) => {
      const group = groupOf(a) - groupOf(b);
      if (group) return group;
      if (sortMode === "priority") return priorityOrder[a.priority] - priorityOrder[b.priority] || a.dueDate.localeCompare(b.dueDate);
      if (sortMode === "title") return a.title.localeCompare(b.title);
      return a.dueDate.localeCompare(b.dueDate);
    });
  }

  function roleActions(assignment) {
    const id = escapeHTML(assignment.id);
    const title = escapeHTML(assignment.title);

    if (role === "advisor") {
      return `<span class="read-only-pill">Read only</span>`;
    }

    if (role === "admin") {
      let actions = "";
      if (assignment.extensionRequestedAt) {
        actions += `<button class="button button-primary" type="button" data-action="approve-extension" aria-label="Approve extension for ${title}"><svg class="icon" aria-hidden="true"><use href="#icon-clock"></use></svg> Approve extension</button>`;
      }
      let iconActions = `<button class="row-action" type="button" data-action="edit" aria-label="Edit ${title}" title="Edit assignment"><svg class="icon" aria-hidden="true"><use href="#icon-edit"></use></svg></button>`;
      if (assignment.status === "submitted") {
        iconActions = `<button class="row-action approve" type="button" data-action="review" aria-label="Complete ${title}" title="Review and complete"><svg class="icon" aria-hidden="true"><use href="#icon-check-circle"></use></svg></button>${iconActions}`;
      }
      return `${actions}${iconActions}<button class="row-action delete" type="button" data-action="delete" aria-label="Delete ${title}" title="Delete assignment"><svg class="icon" aria-hidden="true"><use href="#icon-trash"></use></svg></button>`;
    }

    if (assignment.status === "pending" || assignment.status === "in-progress") {
      const extension = isOverdue(assignment) && !assignment.extensionRequestedAt
        ? `<button class="button button-secondary" type="button" data-action="extension" aria-label="Request an extension for ${title}"><svg class="icon" aria-hidden="true"><use href="#icon-clock"></use></svg> Request extension</button>`
        : "";
      return `${extension}<button class="button button-primary submit-work" type="button" data-action="submit" aria-label="Submit ${title}"><svg class="icon" aria-hidden="true"><use href="#icon-upload"></use></svg> Submit work</button>`;
    }
    return `<button class="button button-secondary" type="button" data-action="view-submission" aria-label="View submission for ${title}">View submission</button>`;
  }

  function scoreMarkup(assignment, rank) {
    const id = escapeHTML(assignment.id);
    const title = escapeHTML(assignment.title);
    if (dismissedScores.has(assignment.id)) {
      return `<button class="score-muted" type="button" data-restore-id="${id}" aria-label="Show recommendation for ${title}" title="Recommendation hidden — click to show">Hidden</button>`;
    }
    return `<span class="score-cluster"><span class="score-chip" title="${escapeHTML(rank.reason)}" aria-label="Priority score ${rank.score} out of 100">${rank.score}</span><button class="score-dismiss" type="button" data-dismiss-id="${id}" aria-label="Hide recommendation for ${title}" title="Hide this recommendation">&times;</button></span>`;
  }

  function assignmentCard(assignment) {
    const subject = getSubject(assignment.subjectId);
    const due = getDueMeta(assignment);
    const title = escapeHTML(assignment.title);
    const priority = escapeHTML(assignment.priority);
    const status = escapeHTML(assignment.status);
    const completed = assignment.status === "completed";
    const submitted = assignment.status === "submitted";
    const submissionNote = assignment.submissionNote ? escapeHTML(assignment.submissionNote) : "";
    const rank = role === "user" && isActionable(assignment) ? scoreAssignment(assignment) : null;
    const extensionNote = assignment.extensionRequestedAt
      ? `<p class="extension-note"><svg class="icon" aria-hidden="true"><use href="#icon-clock"></use></svg>Extension requested${role === "admin" ? " by the student" : ""} · awaiting approval</p>`
      : "";

    return `
      <article class="assignment-item ${completed ? "is-completed" : ""}" data-assignment-id="${escapeHTML(assignment.id)}">
        <div class="assignment-main">
          <span class="assignment-check" aria-hidden="true"><svg class="icon"><use href="#icon-check-circle"></use></svg></span>
          <div class="assignment-info">
            <div class="course-row"><span class="course-tag course-${subject ? subject.color : "purple"}">${escapeHTML(subject ? subject.shortName : "Subject")}</span>${rank ? scoreMarkup(assignment, rank) : ""}${assignment.importedAt ? `<span class="semester-tag">${escapeHTML(assignment.semester || "Imported")}</span>` : ""}</div>
            <h3 class="assignment-title" title="${title}">${title}</h3>
            <p class="assignment-note" title="${escapeHTML(assignment.notes)}">${escapeHTML(assignment.notes || "No extra instructions")}</p>
            ${extensionNote}
            ${submitted && submissionNote ? `<p class="submission-preview"><svg class="icon" aria-hidden="true"><use href="#icon-upload"></use></svg>${submissionNote}</p>` : ""}
          </div>
        </div>
        <div class="assignment-due ${due.className}"><span>Deadline</span><strong>${escapeHTML(due.label)}</strong><small>${escapeHTML(due.detail)}</small></div>
        <span class="priority-badge priority-${priority}">${priority.charAt(0).toUpperCase() + priority.slice(1)}</span>
        <span class="status-badge status-${status}">${statusLabel(assignment.status)}</span>
        <div class="row-actions ${role === "user" ? "has-workflow" : ""}">${roleActions(assignment)}</div>
      </article>
    `;
  }

  function renderAssignments(scope = null) {
    if (role === "advisor") return;
    const list = scope ? $("#subject-assignment-list") : assignmentList;
    const empty = scope ? $("#subject-empty") : assignmentEmpty;
    const visible = getVisibleAssignments(scope);
    const totalForScope = scope ? assignments.filter((assignment) => assignment.subjectId === scope).length : assignments.length;
    const shown = scope ? visible : visible.slice(0, listLimit);
    list.hidden = visible.length === 0;
    empty.hidden = visible.length !== 0;
    list.innerHTML = shown.map(assignmentCard).join("");

    if (!scope) {
      $("#list-count").textContent = visible.length
        ? `Showing ${shown.length} of ${visible.length} assignments`
        : "No assignments to show";
      $("#load-more").hidden = shown.length >= visible.length;
    }

    if (!scope) {
      $("#assignment-empty-message").textContent = searchQuery || activeFilter !== "all"
        ? "Try a different search or status filter."
        : role === "admin"
          ? "No assignments yet. Use Add assignment to create one."
          : "Nothing here right now. New deadlines will appear as soon as they are added.";
    } else {
      $("#subject-empty-message").textContent = totalForScope === 0
        ? role === "admin"
          ? "There are no assignments for this subject yet. Use Add assignment to create one."
          : "There are no assignments due for this subject right now. Enjoy the breathing room."
        : "No assignments match this search or filter.";
    }
  }

  function renderSubjects() {
    if (role === "advisor") return;
    const query = searchQuery.toLowerCase();
    const visible = MOCK_SUBJECTS.filter((subject) => {
      const text = `${subject.name} ${subject.code} ${subject.teacher}`.toLowerCase();
      return text.includes(query);
    });

    $("#stat-subjects").textContent = MOCK_SUBJECTS.length;
    $("#subject-count").textContent = `${visible.length} of ${MOCK_SUBJECTS.length} subjects`;
    subjectGrid.innerHTML = visible.map((subject) => {
      const meta = getSubjectMeta(subject.id);
      const nearest = meta.nearest ? getDueMeta(meta.nearest) : null;
      return `
        <button class="subject-card subject-${escapeHTML(subject.color)}" type="button" data-subject-id="${escapeHTML(subject.id)}" aria-label="Open ${escapeHTML(subject.name)}, ${meta.open} open assignment${meta.open === 1 ? "" : "s"}">
          <span class="subject-card-top">
            <span class="subject-icon"><svg class="icon" aria-hidden="true"><use href="#icon-${escapeHTML(subject.icon)}"></use></svg></span>
            <span class="subject-code">${escapeHTML(subject.code)}</span>
          </span>
          <span class="subject-name">${escapeHTML(subject.shortName)}</span>
          <span class="subject-teacher">${escapeHTML(subject.teacher)}</span>
          <span class="subject-card-bottom">
            <span class="subject-due ${meta.overdue ? "has-overdue" : ""}">${meta.nearest ? `${escapeHTML(nearest.label)} · ${escapeHTML(nearest.detail)}` : "No assignments due"}</span>
            <span class="subject-open"><svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></span>
          </span>
          <span class="subject-progress"><span style="width:${meta.total ? Math.round(((meta.total - meta.open) / meta.total) * 100) : 0}%"></span></span>
          <span class="subject-progress-caption">${meta.total - meta.open} of ${meta.total} completed</span>
        </button>
      `;
    }).join("");

    if (!visible.length) {
      subjectGrid.innerHTML = `<div class="empty-state subject-search-empty"><h3>No subjects found</h3><p>Try a subject name, code, or teacher.</p></div>`;
    }
  }

  function renderStats() {
    if (role === "advisor") return;
    const admin = role === "admin";
    const open = assignments.filter((assignment) => assignment.status !== "completed");
    const completed = assignments.filter((assignment) => assignment.status === "completed").length;
    const submittedCount = assignments.filter((assignment) => assignment.status === "submitted").length;
    const overdue = open.filter(isOverdue).length;
    const dueThisWeek = open.filter((assignment) => {
      const days = daysUntil(assignment.dueDate);
      return days >= 0 && days <= 6;
    }).length;
    const percentage = assignments.length ? Math.round((completed / assignments.length) * 100) : 0;

    $("#stat-due").textContent = open.length;
    $("#stat-due-caption").textContent = `${dueThisWeek} due in the next 7 days`;
    $("#stat-overdue").textContent = overdue;
    $("#stat-completed").textContent = admin ? submittedCount : completed;
    $("#completion-caption").textContent = admin
      ? `${submittedCount} submission${submittedCount === 1 ? "" : "s"} to grade`
      : `${percentage}% of all work`;
    $("#overall-percentage").textContent = `${percentage}%`;
    $("#overall-ring").style.setProperty("--progress", `${percentage * 3.6}deg`);
    $("#sidebar-progress").textContent = `${percentage}%`;
    $("#sidebar-progress-bar").style.width = `${percentage}%`;
    $("#nav-assignment-count").textContent = open.length;

    $("#nav-submission-count").textContent = submittedCount;
    $("#submission-count").textContent = `${submittedCount} awaiting review`;

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const firstName = escapeHTML(currentUser.shortName || currentUser.displayName.split(/\s+/)[0]);
    $("#welcome-title").innerHTML = `${greeting}, <span>${firstName}.</span>`;
    $("#today-label").textContent = new Intl.DateTimeFormat("en-GB", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).format(today);

    const message = $("#welcome-message");
    message.hidden = false;
    if (admin) {
      message.innerHTML = submittedCount
        ? `<strong>${submittedCount} submission${submittedCount === 1 ? "" : "s"}</strong> awaiting your review. Open Submissions to grade ${submittedCount === 1 ? "it" : "them"}.`
        : "All submitted work has been reviewed. Add an assignment to keep the workspace moving.";
    } else if (overdue > 0) {
      message.innerHTML = `You have <strong>${overdue} overdue assignment${overdue === 1 ? "" : "s"}</strong>. Open a subject to submit your work.`;
    } else if (dueThisWeek > 0) {
      message.innerHTML = `You have <strong>${dueThisWeek} assignment${dueThisWeek === 1 ? "" : "s"} due this week</strong>. Choose a subject and keep moving.`;
    } else if (assignments.length > 0 && completed === assignments.length) {
      message.innerHTML = `All assignments are complete. <strong>Great work, ${firstName}!</strong>`;
    } else {
      message.textContent = "Choose a subject to see its assignments and upcoming deadlines.";
    }
  }

  function renderNextDeadline() {
    if (role === "advisor") return;
    const isAdmin = role === "admin";
    const actionable = assignments.filter((assignment) => assignment.status !== "completed" && assignment.status !== "submitted");
    const upcoming = actionable
      .filter((assignment) => daysUntil(assignment.dueDate) >= 0)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const overdue = actionable
      .filter((assignment) => daysUntil(assignment.dueDate) < 0)
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
    const next = upcoming[0] || overdue[0];
    const submittedCount = assignments.filter((assignment) => assignment.status === "submitted").length;
    const container = $("#next-deadline-content");
    $("#next-deadline-eyebrow").textContent = isAdmin ? "Workspace focus" : upcoming.length ? "Focus next" : "Needs attention";

    if (!next) {
      const title = isAdmin ? "No deadlines to manage right now" : submittedCount ? "All caught up" : "Nothing due right now";
      const detail = isAdmin
        ? submittedCount
          ? `${submittedCount} submitted assignment${submittedCount === 1 ? "" : "s"} waiting in the review queue.`
          : "Add an assignment to start the schedule."
        : submittedCount
          ? "Your submitted work is waiting for review."
          : "Enjoy the breathing room.";
      container.innerHTML = `<div class="next-empty"><svg class="icon" aria-hidden="true"><use href="#icon-check-circle"></use></svg><strong>${title}</strong><p>${detail}</p></div>`;
      return;
    }

    const due = getDueMeta(next);
    const subject = getSubject(next.subjectId);
    container.innerHTML = `
      <button class="next-course" type="button" data-open-subject="${escapeHTML(next.subjectId)}">${escapeHTML(subject ? subject.shortName : "Subject")}</button>
      <h3>${escapeHTML(next.title)}</h3>
      <div class="next-deadline-meta ${due.className}"><svg class="icon" aria-hidden="true"><use href="#icon-clock"></use></svg><span>${escapeHTML(due.label)} · ${escapeHTML(formatDate(next.dueDate))}</span></div>
      <button class="button ${isAdmin ? "button-secondary" : "button-primary"} next-action-button" type="button" data-next-action="${escapeHTML(next.id)}">${isAdmin ? `<svg class="icon" aria-hidden="true"><use href="#icon-edit"></use></svg> Edit assignment` : `<svg class="icon" aria-hidden="true"><use href="#icon-upload"></use></svg> Submit work`}</button>
    `;
  }

  function renderSubmissions() {
    if (role === "advisor") return;
    const submitted = assignments.filter((assignment) => assignment.status === "submitted");
    const list = $("#submission-list");
    $("#submissions-empty").hidden = submitted.length !== 0;
    list.hidden = submitted.length === 0;
    $("#submissions-title").textContent = role === "admin" ? "Review submissions" : "Submissions";
    $("#submissions-description").textContent = role === "admin"
      ? "Review student work and mark accepted submissions as completed."
      : "Track the assignments you have submitted for completion.";
    list.innerHTML = submitted.map((assignment) => `
      <article class="assignment-item" data-assignment-id="${escapeHTML(assignment.id)}">
        <div class="assignment-main">
          <span class="assignment-check" aria-hidden="true"><svg class="icon"><use href="#icon-upload"></use></svg></span>
          <div class="assignment-info">
            <div class="course-row"><span class="course-tag course-${escapeHTML(getSubject(assignment.subjectId).color)}">${escapeHTML(getSubject(assignment.subjectId).shortName)}</span></div>
            <h3 class="assignment-title">${escapeHTML(assignment.title)}</h3>
            <p class="submission-preview">${escapeHTML(assignment.submissionNote)}</p>
          </div>
        </div>
        <div class="assignment-due"><span>Submitted</span><strong>${formatDate(assignment.submittedAt ? assignment.submittedAt.slice(0, 10) : assignment.dueDate, { day: "numeric", month: "short" })}</strong><small>${escapeHTML(formatDate(assignment.dueDate, { day: "numeric", month: "short" }))} deadline</small></div>
        <span class="priority-badge priority-${escapeHTML(assignment.priority)}">${escapeHTML(assignment.priority.charAt(0).toUpperCase() + assignment.priority.slice(1))}</span>
        <span class="status-badge status-submitted">Submitted</span>
        <div class="row-actions">${roleActions(assignment)}</div>
      </article>
    `).join("");
  }

  function renderWeeklyChart() {
    if (role === "advisor") return;
    const mondayOffset = (today.getDay() + 6) % 7;
    const monday = addDays(today, -mondayOffset);
    const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
    const counts = days.map((day) => {
      const key = toISODate(day);
      const due = assignments.filter((assignment) => assignment.dueDate === key);
      return { day, key, total: due.length, completed: due.filter((assignment) => assignment.status === "completed").length };
    });
    const max = Math.max(1, ...counts.map((item) => item.total));
    const totalDue = counts.reduce((sum, item) => sum + item.total, 0);
    const totalDone = counts.reduce((sum, item) => sum + item.completed, 0);
    const rangeLabel = `${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(monday)} – ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(days[6])}`;

    $("#week-range").textContent = rangeLabel;
    $("#weekly-chart").setAttribute("aria-label", `Weekly workload chart for ${rangeLabel}: ${totalDue} due, ${totalDone} completed. The table below lists exact counts per day.`);

    const width = 320;
    const height = 132;
    const pad = { top: 12, right: 8, bottom: 24, left: 26 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const step = Math.max(1, Math.ceil(max / 4));
    const ceiling = Math.max(step, Math.ceil(max / step) * step);
    const slot = plotW / 7;
    const baseline = pad.top + plotH;
    const scaleY = (value) => baseline - (value / ceiling) * plotH;
    const ticks = Array.from({ length: Math.round(ceiling / step) + 1 }, (_, index) => index * step);
    const grid = ticks.map((tick) => {
      const y = scaleY(tick);
      return `<line class="chart-grid${tick === 0 ? " chart-baseline" : ""}" x1="${pad.left}" x2="${width - pad.right}" y1="${y}" y2="${y}"></line><text class="chart-tick" x="${pad.left - 6}" y="${y + 3}" text-anchor="end">${tick}</text>`;
    }).join("");

    const bars = counts.map((item, index) => {
      const center = pad.left + slot * (index + 0.5);
      const barWidth = Math.min(22, slot * 0.48);
      const x = center - barWidth / 2;
      const totalHeight = (item.total / ceiling) * plotH;
      const doneHeight = item.total ? (item.completed / item.total) * totalHeight : 0;
      const pendingHeight = totalHeight - doneHeight;
      const isToday = item.key === toISODate(today);
      const shortLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(item.day);
      const fullLabel = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "short" }).format(item.day);
      const title = `${fullLabel}: ${item.total} assignment${item.total === 1 ? "" : "s"} due, ${item.completed} completed`;
      const clipId = `week-bar-${index}`;
      const barMarkup = item.total
        ? `<clipPath id="${clipId}"><rect x="${x}" y="${baseline - totalHeight}" width="${barWidth}" height="${totalHeight}" rx="4"></rect></clipPath><g clip-path="url(#${clipId})" class="chart-bar-group" style="animation-delay: ${index * 35}ms"><rect class="chart-bar-pending" x="${x}" y="${baseline - totalHeight}" width="${barWidth}" height="${pendingHeight}"></rect><rect class="chart-bar-complete" x="${x}" y="${baseline - doneHeight}" width="${barWidth}" height="${doneHeight}"></rect></g>`
        : "";
      const labelMarkup = isToday
        ? `<rect class="chart-today-pill" x="${center - 11}" y="${baseline + 6}" width="22" height="15" rx="5"></rect><text class="chart-day-text is-today" x="${center}" y="${baseline + 17}" text-anchor="middle">${shortLabel}</text>`
        : `<text class="chart-day-text" x="${center}" y="${baseline + 17}" text-anchor="middle">${shortLabel}</text>`;
      return `<g class="chart-col">${barMarkup}${labelMarkup}<title>${title}</title></g>`;
    }).join("");

    const emptyNote = totalDue === 0
      ? `<text class="chart-empty-note" x="${pad.left + plotW / 2}" y="${pad.top + 16}" text-anchor="middle">No deadlines this week</text>`
      : "";

    $("#weekly-chart").innerHTML = `<svg class="weekly-svg" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${grid}${bars}${emptyNote}</svg>`;

    $("#weekly-table").innerHTML = `<table class="weekly-table"><caption>Assignments due each day, ${escapeHTML(rangeLabel)}</caption><thead><tr><th scope="col">Day</th><th scope="col">Due</th><th scope="col">Completed</th></tr></thead><tbody>${counts.map((item) => `<tr><th scope="row">${new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "short" }).format(item.day)}</th><td>${item.total}</td><td>${item.completed}</td></tr>`).join("")}</tbody></table>`;
  }

  function renderCalendarSelection() {
    const due = assignments.filter((assignment) => assignment.dueDate === selectedDate);
    const dateLabel = formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    $("#calendar-selection").innerHTML = !due.length
      ? `<svg class="icon" aria-hidden="true"><use href="#icon-calendar"></use></svg><span><strong>${escapeHTML(dateLabel)}</strong> · No deadlines on this day.</span>`
      : `<svg class="icon" aria-hidden="true"><use href="#icon-calendar"></use></svg><span><strong>${escapeHTML(dateLabel)}</strong> · ${due.map((assignment) => `${escapeHTML(assignment.title)} (${statusLabel(assignment.status)})`).join(" · ")}</span>`;
  }

  function renderCalendar() {
    if (role === "advisor") return;
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const gridStart = addDays(firstDay, -((firstDay.getDay() + 6) % 7));
    $("#calendar-month").textContent = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(calendarMonth);

    $("#calendar-grid").innerHTML = Array.from({ length: 42 }, (_, index) => {
      const date = addDays(gridStart, index);
      const key = toISODate(date);
      const due = assignments.filter((assignment) => assignment.dueDate === key);
      const dots = due.slice(0, 3).map((assignment) => `<span class="calendar-dot ${assignment.status === "completed" ? "is-completed" : isOverdue(assignment) ? "is-overdue" : ""}"></span>`).join("");
      const label = `${formatDate(key, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${due.length} deadline${due.length === 1 ? "" : "s"}`;
      return `<button class="calendar-day ${date.getMonth() !== month ? "is-outside" : ""} ${key === toISODate(today) ? "is-today" : ""} ${key === selectedDate ? "is-selected" : ""}" type="button" data-date="${key}" aria-label="${escapeHTML(label)}" aria-pressed="${key === selectedDate}"><span class="calendar-day-number">${date.getDate()}</span><span class="calendar-dots">${dots}${due.length > 3 ? `<span class="calendar-more">+${due.length - 3}</span>` : ""}</span></button>`;
    }).join("");
    renderCalendarSelection();
  }

  function renderNotifications() {
    if (role === "advisor") return;
    const reminders = assignments.filter((assignment) => assignment.status !== "completed" && daysUntil(assignment.dueDate) <= 3).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    $("#notification-count").textContent = reminders.length;
    $("#notification-dot").hidden = reminders.length === 0;
    $("#notification-list").innerHTML = reminders.length
      ? reminders.slice(0, 5).map((assignment) => {
          const due = getDueMeta(assignment);
          return `<div class="notification-item"><span class="notification-item-icon ${isOverdue(assignment) ? "" : "is-upcoming"}"><svg class="icon" aria-hidden="true"><use href="${isOverdue(assignment) ? "#icon-alert" : "#icon-clock"}"></use></svg></span><span><strong>${escapeHTML(assignment.title)}</strong><small>${escapeHTML(due.label)} · ${escapeHTML(getSubject(assignment.subjectId).shortName)}</small></span></div>`;
        }).join("")
      : `<div class="notification-empty">No urgent deadlines. You’re all caught up.</div>`;
  }

  function renderSubjectDetail() {
    const subject = getSubject(activeSubjectId);
    if (!subject) return;
    const meta = getSubjectMeta(subject.id);
    $("#subject-detail-code").textContent = `${subject.code} · ${subject.teacher}`;
    $("#subject-detail-title").textContent = subject.name;
    $("#subject-detail-description").textContent = subject.description;
    $("#subject-detail-icon").className = `subject-detail-icon subject-${subject.color}`;
    $("#subject-detail-meta").innerHTML = `<span><strong>${meta.total}</strong> Total assignments</span><span><strong>${meta.open}</strong> Open</span><span class="${meta.overdue ? "has-overdue" : ""}"><strong>${meta.overdue}</strong> Overdue</span>`;
    renderAssignments(subject.id);
  }

  function renderRoute() {
    const advisor = role === "advisor";
    document.body.classList.toggle("route-dashboard", activeRoute === "dashboard");
    document.body.classList.toggle("route-assignments", activeRoute === "assignments");
    document.body.classList.toggle("route-plan", activeRoute === "plan");
    document.body.classList.toggle("route-resources", activeRoute === "resources");
    $("#overview").hidden = advisor || activeRoute !== "dashboard";
    $(".subject-section").hidden = advisor || activeRoute !== "dashboard";
    $("#assignments").hidden = advisor || !["dashboard", "assignments"].includes(activeRoute);
    $("#subject-detail").hidden = activeRoute !== "subject";
    $("#submissions").hidden = advisor || activeRoute !== "submissions";
    $("#calendar").hidden = advisor || activeRoute !== "calendar";
    $("#plan").hidden = !(role === "user" && activeRoute === "plan");
    $("#resources").hidden = advisor || activeRoute !== "resources";
    $("#advisor-panel").hidden = !(advisor && ["dashboard", "advisor"].includes(activeRoute));
    $("#priority-panel").hidden = !(activeRoute === "assignments" && role === "user");
    $("#import-panel").hidden = !(activeRoute === "assignments" && role === "admin");

    if (advisor) renderAdvisor();

    const titles = { dashboard: "Dashboard", assignments: "Assignments", submissions: "Submissions", calendar: "Calendar", advisor: "Students", plan: "Study plan", resources: "Resources" };
    $("#page-title").textContent = activeRoute === "subject" ? getSubject(activeSubjectId).shortName : titles[activeRoute];
    $("#page-title").setAttribute("tabindex", "-1");
    $$(".side-link").forEach((link) => link.classList.toggle("is-active", link.dataset.route === activeRoute));

    if (activeRoute === "subject") renderSubjectDetail();
    if (activeRoute === "submissions") renderSubmissions();
  }

  function renderAll() {
    renderSubjects();
    renderAssignments();
    renderStats();
    renderNextDeadline();
    renderSubmissions();
    renderWeeklyChart();
    renderCalendar();
    renderNotifications();
    renderPriorityPanel();
    renderConsent();
    renderImportPanelState();
    renderPlan();
    renderResources();
    renderRoute();
    renderPermissions();
  }

  function setFilter(filter) {
    activeFilter = filter;
    listLimit = 20;
    $$(".filter-tab").forEach((tab) => {
      const active = tab.dataset.filter === filter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    if (activeRoute === "subject") renderAssignments(activeSubjectId);
    else renderAssignments();
  }

  function navigate(route, options = {}) {
    if (role === "advisor" && !["dashboard", "advisor"].includes(route)) route = "dashboard";
    if (route === "advisor" && role !== "advisor") route = "dashboard";
    if (route === "plan" && role !== "user") route = "dashboard";
    activeRoute = route;
    if (route === "subject") activeSubjectId = options.subjectId || activeSubjectId;
    activeFilter = "all";
    searchQuery = "";
    listLimit = 20;
    [globalSearch, assignmentSearch, subjectSearch].forEach((input) => { input.value = ""; });
    $$(".filter-tab").forEach((tab) => {
      const active = tab.dataset.filter === "all";
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    if (["dashboard", "assignments", "submissions", "calendar", "advisor", "plan", "resources"].includes(route)) {
      window.history.replaceState(null, "", `#${route}`);
    }

    renderAll();
    closeSidebar();
    closeNotifications();
    window.scrollTo({ top: 0, behavior: "auto" });
    $("#page-title").focus({ preventScroll: true });
  }

  function getInitials(name) {
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return words.slice(0, 3).map((word) => word[0]).join("").toUpperCase();
  }

  function renderPermissions() {
    const admin = role === "admin";
    const advisor = role === "advisor";
    document.body.classList.toggle("role-admin", admin);
    document.body.classList.toggle("role-advisor", advisor);
    $("#role-icon").setAttribute("href", admin ? "#icon-shield" : advisor ? "#icon-users" : "#icon-user");
    $("#active-role-label").textContent = admin ? "Admin" : advisor ? "Advisor" : "User";
    $("#active-user-name").textContent = currentUser.displayName;
    $("#active-role").title = `${currentUser.displayName} · ${admin ? "Admin" : advisor ? "Advisor" : "Student"} account`;
    $("#active-role").setAttribute("aria-label", `Signed in as ${currentUser.displayName}, ${admin ? "Admin" : advisor ? "Advisor" : "Student"}`);
    $("#sidebar-avatar").textContent = getInitials(currentUser.displayName);
    $("#sidebar-profile-name").textContent = currentUser.displayName;
    $("#sidebar-profile-meta").textContent = admin ? "Administrator" : advisor ? "Academic advisor" : "SAP 64852";
    $("#sidebar-profile-status").title = admin ? "Active admin" : advisor ? "Active advisor" : "Active student";
    $("#semester-card").hidden = admin || advisor;
    $("#page-workspace-label").textContent = admin ? "Admin workspace" : advisor ? "Advisor workspace" : "Student workspace";
    $("#stat-subjects-label").textContent = admin ? "Subjects" : "My subjects";
    $("#stat-subjects-caption").textContent = admin ? "Across the workspace" : "Your current courses";
    $("#stat-completed-label").textContent = admin ? "Awaiting review" : "Completed";
    $("#subjects-eyebrow").textContent = admin ? "Courses" : "Your courses";
    $("#subjects-title").textContent = admin ? "Manage subjects" : "Choose a subject";
    $("#subjects-description").textContent = admin
      ? "Open a subject to review its assignments, edit deadlines, and add new work."
      : "Open a subject to view its assignments and submit your work.";
    $("#assignments-eyebrow").textContent = admin ? "Across all subjects" : "Across your subjects";
    $$(".admin-only").forEach((element) => { element.hidden = !admin; });
    $$(".user-only").forEach((element) => { element.hidden = admin || advisor; });
    $$(".advisor-only").forEach((element) => { element.hidden = !advisor; });
    $("#welcome-action-label").textContent = admin ? "Add a new assignment" : "Browse my subjects";
    $("#assignment-dialog .eyebrow").textContent = admin ? "Admin access" : "Student access";
  }

  function renderConsent() {
    if (!currentUser) return;
    const shared = hasSharedProgress(currentUser.id);
    $("#consent-toggle").checked = shared;
    const badge = $("#consent-badge");
    badge.textContent = shared ? "On" : "Off";
    badge.classList.toggle("is-on", shared);
    const updated = consentUpdatedLabel(currentUser.id);
    $("#consent-caption").textContent = shared
      ? `On. Shared with your advisor${updated ? ` since ${updated}` : ""}.`
      : "Off. Your advisor sees nothing.";
  }

  function renderAdvisor() {
    const container = $("#advisor-content");
    if (!container) return;
    const students = getStudents();
    const sharedCount = students.filter((student) => hasSharedProgress(student.id)).length;
    $("#advisor-consent-summary").textContent = students.length
      ? `${sharedCount} of ${students.length} student${students.length === 1 ? "" : "s"} sharing`
      : "No students";

    container.innerHTML = students.map((student) => {
      const shared = hasSharedProgress(student.id);
      const head = `<div class="advisor-student-head"><span class="avatar">${escapeHTML(getInitials(student.displayName))}</span><span class="advisor-student-copy"><strong>${escapeHTML(student.displayName)}</strong><small>${escapeHTML(student.username)}@tracker.local · Student</small></span><span class="consent-badge ${shared ? "is-on" : ""}">${shared ? "Shared" : "Not shared"}</span></div>`;

      if (!shared) {
        return `<article class="advisor-student">${head}<div class="advisor-restricted"><span class="advisor-lock"><svg class="icon" aria-hidden="true"><use href="#icon-lock"></use></svg></span><div><strong>No progress shared</strong><p>${escapeHTML(student.shortName)} has not granted access. Completion counts, deadlines and early-warning flags stay hidden until the student chooses to share. Consent is private by default and revocable.</p></div></div></article>`;
      }

      const open = assignments.filter((assignment) => assignment.status !== "completed");
      const completed = assignments.filter((assignment) => assignment.status === "completed").length;
      const overdue = open.filter(isOverdue).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      const dueSoon = open.filter((assignment) => {
        const days = daysUntil(assignment.dueDate);
        return days >= 0 && days <= 3;
      });
      const percentage = assignments.length ? Math.round((completed / assignments.length) * 100) : 0;
      const flags = [];
      if (overdue.length) flags.push({ level: "high", text: `${overdue.length} assignment${overdue.length === 1 ? "" : "s"} overdue — earliest: ${overdue[0].title}.` });
      if (dueSoon.length) flags.push({ level: "medium", text: `${dueSoon.length} assignment${dueSoon.length === 1 ? "" : "s"} due in the next 3 days.` });
      if (percentage < 40) flags.push({ level: "low", text: `Completion is ${percentage}%. A check-in may help.` });
      if (!flags.length) flags.push({ level: "ok", text: "No early-warning flags. Deadlines look manageable." });

      const upcoming = open.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 6);
      const updated = consentUpdatedLabel(student.id);

      return `
        <article class="advisor-student">
          ${head}
          <div class="advisor-shared">
            <div class="advisor-progress">
              <span><strong>${percentage}%</strong> completed</span>
              <span>${completed} of ${assignments.length} assignments</span>
              <span class="advisor-progress-bar"><span style="width:${percentage}%"></span></span>
            </div>
            ${updated ? `<p class="advisor-consent-note">Consent granted ${escapeHTML(updated)}. The student can revoke it at any time.</p>` : ""}
            <ul class="advisor-flags">${flags.map((flag) => `<li class="flag-${flag.level}"><svg class="icon" aria-hidden="true"><use href="${flag.level === "ok" ? "#icon-check-circle" : "#icon-alert"}"></use></svg>${escapeHTML(flag.text)}</li>`).join("")}</ul>
            <h3 class="advisor-subheading">Next deadlines</h3>
            <ul class="advisor-deadlines">${upcoming.length ? upcoming.map((assignment) => {
              const due = getDueMeta(assignment);
              const subject = getSubject(assignment.subjectId);
              return `<li><span><strong>${escapeHTML(assignment.title)}</strong><small>${escapeHTML(subject ? subject.shortName : "Subject")}</small></span><span class="advisor-due ${due.className}">${escapeHTML(due.label)}</span></li>`;
            }).join("") : "<li><span><strong>Nothing open</strong><small>All assigned work is complete.</small></span></li>"}</ul>
            <p class="advisor-privacy"><svg class="icon" aria-hidden="true"><use href="#icon-lock"></use></svg>Submission notes and private work are never shown to advisors.</p>
          </div>
        </article>`;
    }).join("");
  }

  function renderPriorityPanel() {
    if (role !== "user") return;
    ["urgency", "importance", "workload"].forEach((key) => {
      const input = $(`#weight-${key}`);
      const output = $(`#weight-${key}-value`);
      if (input) input.value = priorityWeights[key];
      if (output) output.textContent = priorityWeights[key];
    });
    const reset = $("#reset-weights");
    if (reset) reset.disabled = isDefaultWeights();

    const hiddenOpen = assignments.filter((assignment) => isActionable(assignment) && dismissedScores.has(assignment.id)).length;
    const restore = $("#restore-recommendations");
    if (restore) {
      restore.hidden = hiddenOpen === 0;
      $("#restore-recommendations-label").textContent = `Show ${hiddenOpen} hidden score${hiddenOpen === 1 ? "" : "s"}`;
    }

    const list = $("#priority-top-list");
    if (!list) return;
    const top = assignments
      .filter((assignment) => isActionable(assignment) && !dismissedScores.has(assignment.id))
      .map((assignment) => ({ assignment, rank: scoreAssignment(assignment) }))
      .sort((a, b) => b.rank.score - a.rank.score || a.assignment.dueDate.localeCompare(b.assignment.dueDate))
      .slice(0, 3);
    list.innerHTML = top.length
      ? top.map(({ assignment, rank }, index) => `<li><span class="score-chip" aria-hidden="true">${rank.score}</span><span><strong>${index + 1}. ${escapeHTML(assignment.title)}</strong><small>${escapeHTML(getSubject(assignment.subjectId).shortName)} · ${escapeHTML(rank.reason)}</small></span></li>`).join("")
      : `<li class="priority-empty">${hiddenOpen ? "Every open score is hidden. Use Show hidden scores to bring them back." : "No open assignments to rank yet."}</li>`;
  }

  function renderImportPanelState() {
    const button = $("#undo-import");
    if (button) button.hidden = !Array.isArray(loadJSON(STORAGE_KEYS.importBackup, null));
  }

  function persistDismissed() {
    saveJSON(STORAGE_KEYS.dismissed, [...dismissedScores]);
  }

  function dismissScore(id) {
    if (role !== "user" || !assignments.some((assignment) => assignment.id === id)) return;
    dismissedScores.add(id);
    persistDismissed();
    renderAssignments();
    renderPriorityPanel();
    showToast("Recommendation hidden.", () => {
      dismissedScores.delete(id);
      persistDismissed();
      renderAssignments();
      renderPriorityPanel();
      showToast("Recommendation shown again.");
    });
  }

  function restoreScore(id) {
    if (!dismissedScores.delete(id)) return;
    persistDismissed();
    renderAssignments();
    renderPriorityPanel();
    if (activeRoute === "plan") renderPlan();
    showToast("Recommendation shown again.");
  }

  function restoreAllScores() {
    if (!dismissedScores.size) return;
    dismissedScores.clear();
    persistDismissed();
    renderAssignments();
    renderPriorityPanel();
    showToast("All hidden scores are visible again.");
  }

  function computeStudyPlan() {
    return Engine.computePlan({ assignments, settings: planSettings, weights: priorityWeights, today });
  }

  function renderPlan() {
    if (role !== "user" || activeRoute !== "plan" || planLoading) return;
    $("#plan-horizon").value = String(planSettings.horizon);
    $("#plan-capacity").value = String(planSettings.capacity);
    $("#plan-mode").value = planSettings.mode;

    const plan = computeStudyPlan();
    const todayKey = toISODate(today);
    $("#plan-status").textContent = plan.total
      ? `Planned ${plan.placed} of ${plan.total} open task${plan.total === 1 ? "" : "s"} across ${planSettings.horizon} days at ${planSettings.capacity} per day.${plan.unplaced.length ? ` ${plan.unplaced.length} task${plan.unplaced.length === 1 ? "" : "s"} could not fit before the deadline.` : ""}`
      : "Nothing to plan yet — every assignment is completed or awaiting review.";

    $("#plan-days").innerHTML = plan.days.map((day) => {
      const full = day.tasks.length >= planSettings.capacity;
      const isToday = day.key === todayKey;
      const dateLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(day.date);
      const tasks = day.tasks.length
        ? `<ul class="plan-task-list">${day.tasks.map(({ assignment, rank }) => {
            const due = getDueMeta(assignment);
            const subject = getSubject(assignment.subjectId);
            return `<li class="plan-task"><span class="plan-task-copy"><strong>${escapeHTML(assignment.title)}</strong><small>${escapeHTML(subject ? subject.shortName : "Subject")} · ${escapeHTML(due.label)}</small></span><span class="score-chip" title="${escapeHTML(rank.reason)}" aria-label="Priority score ${rank.score} out of 100">${rank.score}</span></li>`;
          }).join("")}</ul>`
        : `<p class="plan-free">Free study block.</p>`;
      return `<article class="plan-day ${isToday ? "is-today" : ""}"><header class="plan-day-head"><strong>${isToday ? "Today" : dateLabel}</strong><span class="plan-capacity ${full ? "is-full" : ""}">${day.tasks.length}/${planSettings.capacity}</span></header>${tasks}</article>`;
    }).join("");

    const unplaced = $("#plan-unplaced");
    unplaced.hidden = plan.unplaced.length === 0;
    unplaced.innerHTML = plan.unplaced.length
      ? `<h3>Could not fit before the deadline (${plan.unplaced.length})</h3><ul>${plan.unplaced.map(({ assignment, latestIndex }) => {
          const due = getDueMeta(assignment);
          const cutoff = addDays(today, Math.min(planSettings.horizon - 1, latestIndex));
          return `<li><strong>${escapeHTML(assignment.title)}</strong><small>${escapeHTML(due.label)} · every free block up to ${escapeHTML(new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(cutoff))} is taken.</small></li>`;
        }).join("")}</ul><p>Raise tasks per day or shorten the horizon to make room for these deadlines.</p>`
      : "";
  }

  function renderPlanSkeleton() {
    $("#plan-days").innerHTML = Array.from({ length: 3 }, () => (
      `<div class="plan-day skeleton-day" aria-hidden="true"><span class="skeleton-line w40"></span><span class="skeleton-line w80"></span><span class="skeleton-line w60"></span></div>`
    )).join("");
    $("#plan-unplaced").hidden = true;
  }

  function rebuildPlan() {
    if (role !== "user" || planLoading) return;
    planLoading = true;
    $("#plan-days").setAttribute("aria-busy", "true");
    $("#plan-status").textContent = "Building your plan…";
    renderPlanSkeleton();
    window.clearTimeout(planRenderTimer);
    planRenderTimer = window.setTimeout(() => {
      planLoading = false;
      $("#plan-days").removeAttribute("aria-busy");
      renderPlan();
      showToast("Study plan rebuilt.");
    }, 450);
  }

  function getVisibleResources() {
    const query = resourceQuery.toLowerCase();
    return MOCK_RESOURCES
      .filter((resource) => {
        if (resourceSubject !== "all" && resource.subjectId !== resourceSubject) return false;
        if (resourceType !== "all" && resource.type !== resourceType) return false;
        const subject = getSubject(resource.subjectId);
        const text = `${resource.title} ${resource.type} ${subject ? `${subject.name} ${subject.code} ${subject.shortName}` : ""}`.toLowerCase();
        return text.includes(query);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  function renderResourceTabs() {
    const options = ["all", ...RESOURCE_TYPES];
    $("#resource-type-tabs").innerHTML = options.map((type) => (
      `<button class="filter-tab ${resourceType === type ? "is-active" : ""}" type="button" data-resource-type="${escapeHTML(type)}" aria-pressed="${resourceType === type}">${type === "all" ? "All types" : escapeHTML(type)}</button>`
    )).join("");
  }

  function renderResources() {
    if (role === "advisor" || activeRoute !== "resources" || resourceLoading) return;
    renderResourceTabs();
    const visible = getVisibleResources();
    const grid = $("#resource-grid");
    $("#resource-count").textContent = `${visible.length} of ${MOCK_RESOURCES.length} resources`;
    grid.innerHTML = visible.map((resource) => {
      const subject = getSubject(resource.subjectId);
      const typeSlug = resource.type.toLowerCase().replace(/[^a-z]+/g, "-");
      return `
        <article class="resource-card">
          <div class="resource-card-top">
            <span class="resource-type-badge type-${escapeHTML(typeSlug)}">${escapeHTML(resource.type)}</span>
            <span class="resource-updated">Updated ${escapeHTML(formatDate(resource.updatedAt, { day: "numeric", month: "short" }))}</span>
          </div>
          <h3>${escapeHTML(resource.title)}</h3>
          <p>${escapeHTML(resource.summary)}</p>
          <div class="resource-card-bottom">
            <span class="course-tag course-${subject ? subject.color : "purple"}">${escapeHTML(subject ? subject.shortName : "Subject")}</span>
            <button class="text-button" type="button" data-open-resource="${escapeHTML(resource.id)}" aria-label="Open ${escapeHTML(resource.title)}">Open <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
          </div>
        </article>`;
    }).join("");

    grid.hidden = visible.length === 0;
    $("#resource-empty").hidden = visible.length !== 0;
    $("#resource-empty-message").textContent = resourceQuery || resourceType !== "all" || resourceSubject !== "all"
      ? "No resource matches this search and filter. Try a different subject or type."
      : "The library is empty right now. Refresh the index to rebuild it.";
  }

  function renderResourceSkeleton() {
    $("#resource-grid").innerHTML = Array.from({ length: 6 }, () => (
      `<div class="resource-card skeleton-card" aria-hidden="true"><span class="skeleton-line w40"></span><span class="skeleton-line w80"></span><span class="skeleton-line w60"></span><span class="skeleton-line w40"></span></div>`
    )).join("");
    $("#resource-grid").hidden = false;
    $("#resource-empty").hidden = true;
  }

  function refreshResources() {
    if (role === "advisor" || resourceLoading) return;
    resourceLoading = true;
    $("#resource-grid").setAttribute("aria-busy", "true");
    $("#refresh-resources").disabled = true;
    renderResourceSkeleton();
    window.clearTimeout(resourceRenderTimer);
    resourceRenderTimer = window.setTimeout(() => {
      resourceLoading = false;
      $("#resource-grid").removeAttribute("aria-busy");
      $("#refresh-resources").disabled = false;
      renderResources();
      showToast("Resource index refreshed (simulated).");
    }, 500);
  }

  function applyLowBandwidth() {
    document.body.classList.toggle("low-bandwidth", lowBandwidth);
    const button = $("#bandwidth-toggle");
    button.setAttribute("aria-pressed", String(lowBandwidth));
    button.setAttribute("aria-label", lowBandwidth ? "Turn off low-bandwidth mode" : "Turn on low-bandwidth mode");
    button.setAttribute("title", lowBandwidth ? "Low-bandwidth mode on — simplified visuals" : "Low-bandwidth mode: fewer visuals and a table view for charts");
  }

  function openAssignmentDialog(assignment = null) {
    if (role !== "admin") {
      showToast("Switch to Admin to manage assignments.");
      return;
    }

    assignmentForm.reset();
    $("#assignment-subject").innerHTML = MOCK_SUBJECTS.map((subject) => `<option value="${escapeHTML(subject.id)}">${escapeHTML(subject.name)}</option>`).join("");
    $("#assignment-id").value = assignment ? assignment.id : "";
    $("#assignment-dialog-title").textContent = assignment ? "Edit assignment" : "Add a new assignment";
    $("#save-assignment span").textContent = assignment ? "Save changes" : "Add assignment";

    if (assignment) {
      $("#assignment-title").value = assignment.title;
      $("#assignment-subject").value = assignment.subjectId;
      $("#assignment-due").value = assignment.dueDate;
      $("#assignment-priority").value = assignment.priority;
      $("#assignment-notes").value = assignment.notes || "";
    } else {
      $("#assignment-subject").value = activeSubjectId || MOCK_SUBJECTS[0].id;
      $("#assignment-due").value = toISODate(addDays(today, 1));
    }
    assignmentDialog.showModal();
    window.setTimeout(() => $("#assignment-title").focus(), 50);
  }

  function openSubmissionDialog(assignment) {
    if (role !== "user") {
      showToast("Submission is available in User mode.");
      return;
    }
    submissionForm.reset();
    $("#submission-assignment-id").value = assignment.id;
    $("#submission-assignment-title").textContent = assignment.title;
    submissionDialog.showModal();
    window.setTimeout(() => $("#submission-note").focus(), 50);
  }

  function submitAssignment(id) {
    if (role !== "user") return;
    const assignment = assignments.find((item) => item.id === id);
    const note = $("#submission-note").value.trim();
    if (!assignment || !note || !submissionForm.reportValidity()) return;

    assignment.status = "submitted";
    assignment.submissionNote = note;
    assignment.submittedAt = new Date().toISOString();
    delete assignment.reviewedAt;
    saveJSON(STORAGE_KEYS.assignments, assignments);
    submissionDialog.close();
    renderAll();
    showToast("Assignment submitted for admin review.");
  }

  function reviewSubmission(id) {
    if (role !== "admin") return;
    const assignment = assignments.find((item) => item.id === id);
    if (!assignment || assignment.status !== "submitted") return;
    assignment.status = "completed";
    assignment.reviewedAt = new Date().toISOString();
    saveJSON(STORAGE_KEYS.assignments, assignments);
    renderAll();
    showToast("Submission accepted and marked complete.");
  }

  function deleteAssignment(id) {
    if (role !== "admin") return;
    const index = assignments.findIndex((item) => item.id === id);
    if (index === -1) return;
    const [removed] = assignments.splice(index, 1);
    saveJSON(STORAGE_KEYS.assignments, assignments);
    renderAll();
    showToast(`“${removed.title}” deleted.`, () => {
      assignments.splice(index, 0, removed);
      saveJSON(STORAGE_KEYS.assignments, assignments);
      renderAll();
      showToast("Assignment restored.");
    });
  }

  function requestExtension(id) {
    if (role !== "user") return;
    const assignment = assignments.find((item) => item.id === id);
    if (!assignment || assignment.status === "completed" || assignment.extensionRequestedAt) return;
    assignment.extensionRequestedAt = new Date().toISOString();
    saveJSON(STORAGE_KEYS.assignments, assignments);
    renderAll();
    showToast("Extension requested. Your admin can approve it and move the deadline.");
  }

  function approveExtension(id) {
    if (role !== "admin") return;
    const assignment = assignments.find((item) => item.id === id);
    if (!assignment || !assignment.extensionRequestedAt) return;
    assignment.dueDate = toISODate(addDays(parseISODate(assignment.dueDate), 7));
    assignment.extendedAt = new Date().toISOString();
    delete assignment.extensionRequestedAt;
    saveJSON(STORAGE_KEYS.assignments, assignments);
    renderAll();
    showToast("Extension approved. The deadline moved 7 days later.");
  }

  function setImportStatus(message, type = "") {
    const status = $("#import-status");
    status.textContent = message;
    status.className = `import-status ${type}`.trim();
  }

  function buildSampleCSV() {
    const rows = ["title,subjectCode,dueDate,priority,status"];
    const titles = ["Seminar reflection", "Case study", "Group critique", "Prototype review", "Reading quiz", "Project draft", "Peer feedback", "Lab report", "Presentation rehearsal", "Data exercise"];
    for (let index = 0; index < 22; index += 1) {
      const subject = MOCK_SUBJECTS[index % MOCK_SUBJECTS.length];
      const due = addDays(today, 3 + index * 2);
      const priority = ["high", "medium", "low"][index % 3];
      rows.push(`${titles[index % titles.length]} ${index + 1},${subject.code},${toISODate(due)},${priority},pending`);
    }
    const overlap = assignments.find((assignment) => assignment.status !== "completed") || assignments[0];
    if (overlap) {
      const subject = getSubject(overlap.subjectId);
      rows.push(`Semester 2 ${overlap.title},${subject.code},${overlap.dueDate},high,pending`);
    }
    const sampleDate = toISODate(addDays(today, 12));
    rows.push("Malformed date row,HCI-501,12/12/2026,high,pending");
    rows.push(`Unknown subject row,ZZZ-999,${sampleDate},medium,pending`);
    rows.push(`Invalid priority row,MATH-301,${sampleDate},urgent,pending`);
    rows.push(`,MAD-401,${sampleDate},low,pending`);
    return rows.join("\n");
  }

  function renderImportReport({ imported, errors, overlaps }) {
    const report = $("#import-report");
    if (!errors.length && !overlaps.length) {
      report.hidden = true;
      report.innerHTML = "";
      return;
    }
    const errorList = errors.length
      ? `<div class="import-block"><h3>Rows skipped (${errors.length})</h3><ul class="import-errors">${errors.map((error) => `<li><strong>Row ${error.row}</strong> · ${escapeHTML(error.title)}<small>${escapeHTML(error.problems.join("; "))}</small></li>`).join("")}</ul></div>`
      : "";
    const overlapList = overlaps.length
      ? `<div class="import-block"><h3>Overlapping deadlines kept (${overlaps.length})</h3><ul class="import-overlaps">${overlaps.map((overlap) => `<li><strong>${escapeHTML(overlap.title)}</strong><small>${escapeHTML(overlap.subject)} · ${escapeHTML(formatDate(overlap.dueDate))} overlaps with “${escapeHTML(overlap.existing)}”. Both schedules are kept and tagged “Semester 2”.</small></li>`).join("")}</ul></div>`
      : "";
    report.innerHTML = `<p class="import-summary">${imported} imported · ${errors.length} skipped · ${overlaps.length} overlap${overlaps.length === 1 ? "" : "s"} flagged</p>${errorList}${overlapList}`;
    report.hidden = false;
  }

  function handleImportText(text) {
    const result = Engine.parseCSV(text, {
      subjects: MOCK_SUBJECTS,
      assignments,
      now: new Date(),
      idPrefix: `import-${Date.now()}`
    });

    if (result.empty) {
      $("#import-report").hidden = true;
      setImportStatus("That file is empty or has no data rows. Nothing was changed — try again.", "is-error");
      return;
    }

    if (result.missing.length) {
      $("#import-report").hidden = true;
      const missing = result.missing;
      setImportStatus(`Missing required column${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}. Your existing plans were not changed.`, "is-error");
      return;
    }

    if (result.valid.length) {
      saveJSON(STORAGE_KEYS.importBackup, assignments);
      assignments = assignments.concat(result.valid);
      saveJSON(STORAGE_KEYS.assignments, assignments);
    }

    renderImportReport({ imported: result.valid.length, errors: result.errors, overlaps: result.overlaps });
    renderAll();
    setImportStatus(
      result.valid.length
        ? `Imported ${result.valid.length} of ${result.totalRows} rows. ${result.errors.length ? `${result.errors.length} row${result.errors.length === 1 ? "" : "s"} skipped.` : "No rows were skipped."}`
        : `No rows were imported. ${result.errors.length} row${result.errors.length === 1 ? "" : "s"} need fixing — your existing plans are unchanged.`,
      result.valid.length ? "is-success" : "is-error"
    );
  }

  function undoImport() {
    const backup = loadJSON(STORAGE_KEYS.importBackup, null);
    if (!Array.isArray(backup)) return;
    assignments = backup;
    saveJSON(STORAGE_KEYS.assignments, assignments);
    removeStoredValue(STORAGE_KEYS.importBackup);
    $("#import-report").hidden = true;
    renderAll();
    setImportStatus("Import undone. Every pre-existing plan is restored exactly as it was.", "is-success");
    showToast("Semester 2 import undone.");
  }

  function openSubject(id) {
    if (!getSubject(id)) return;
    navigate("subject", { subjectId: id });
    window.history.replaceState(null, "", `#subject/${encodeURIComponent(id)}`);
  }

  function applyHashRoute() {
    if (!currentUser) return;
    const hashParts = window.location.hash.replace(/^#\/?/, "").split("/");
    if (hashParts[0] === "subject" && getSubject(decodeURIComponent(hashParts[1] || ""))) {
      openSubject(decodeURIComponent(hashParts[1]));
    } else if (["assignments", "submissions", "calendar", "advisor", "plan", "resources"].includes(hashParts[0])) {
      navigate(hashParts[0]);
    }
  }

  function handleAssignmentAction(action, id) {
    const assignment = assignments.find((item) => item.id === id);
    if (!assignment) return;

    if (action === "edit") {
      if (role === "admin") openAssignmentDialog(assignment);
      else showToast("Only an admin can edit assignments.");
    }
    if (action === "delete") deleteAssignment(id);
    if (action === "extension") requestExtension(id);
    if (action === "approve-extension") approveExtension(id);
    if (action === "submit") openSubmissionDialog(assignment);
    if (action === "review") reviewSubmission(id);
    if (action === "view-submission") {
      if (role === "user") showToast(assignment.submissionNote || "Your work is awaiting review.");
      else showToast(assignment.submissionNote || "No submission note available.");
    }
  }

  [assignmentList, $("#subject-assignment-list"), $("#submission-list")].forEach((list) => {
    list.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      const item = event.target.closest("[data-assignment-id]");
      if (button && item) handleAssignmentAction(button.dataset.action, item.dataset.assignmentId);
    });
  });

  $$("[data-open-assignment]").forEach((button) => {
    button.addEventListener("click", () => {
      if (role === "admin") openAssignmentDialog();
      else if (activeRoute === "dashboard") navigate("subjects");
      else showToast("Use Submit work on an assignment to send it for review.");
    });
  });

  $$("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
  [assignmentDialog, submissionDialog].forEach((dialog) => dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  }));

  assignmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (role !== "admin" || !assignmentForm.reportValidity()) return;

    const id = $("#assignment-id").value;
    const data = {
      title: $("#assignment-title").value.trim(),
      subjectId: $("#assignment-subject").value,
      dueDate: $("#assignment-due").value,
      priority: $("#assignment-priority").value,
      notes: $("#assignment-notes").value.trim(),
      status: "pending"
    };

    if (id) {
      const assignment = assignments.find((item) => item.id === id);
      if (assignment) {
        const subjectChanged = assignment.subjectId !== data.subjectId;
        Object.assign(assignment, data);
        if (subjectChanged) assignment.status = "pending";
      }
      showToast("Assignment updated.");
    } else {
      assignments.unshift({ id: `assignment-${Date.now()}`, ...data, createdAt: new Date().toISOString() });
      showToast("New assignment added.");
    }

    saveJSON(STORAGE_KEYS.assignments, assignments);
    assignmentDialog.close();
    renderAll();
  });

  submissionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitAssignment($("#submission-assignment-id").value);
  });

  $$("[data-route]").forEach((element) => element.addEventListener("click", (event) => {
    event.preventDefault();
    navigate(element.dataset.route);
  }));

  subjectGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-subject-id]");
    if (card) openSubject(card.dataset.subjectId);
  });

  $("#next-deadline-content").addEventListener("click", (event) => {
    const subjectButton = event.target.closest("[data-open-subject]");
    const actionButton = event.target.closest("[data-next-action]");
    if (subjectButton) openSubject(subjectButton.dataset.openSubject);
    if (actionButton) {
      const assignment = assignments.find((item) => item.id === actionButton.dataset.nextAction);
      if (assignment) handleAssignmentAction(role === "admin" ? "edit" : assignment.status === "submitted" ? "view-submission" : "submit", assignment.id);
    }
  });

  $$(".filter-tab").forEach((tab) => tab.addEventListener("click", () => setFilter(tab.dataset.filter)));

  [globalSearch, assignmentSearch, subjectSearch].forEach((input) => {
    input.addEventListener("input", () => {
      searchQuery = input.value.trim();
      listLimit = 20;
      [globalSearch, assignmentSearch, subjectSearch].forEach((field) => { field.value = searchQuery; });
      renderSubjects();
      renderAssignments();
      if (activeRoute === "subject") renderAssignments(activeSubjectId);
    });
  });

  $("#sort-button").addEventListener("click", () => {
    sortMode = SORT_ORDER[(SORT_ORDER.indexOf(sortMode) + 1) % SORT_ORDER.length];
    $("#sort-label").textContent = SORT_LABELS[sortMode];
    $("#sort-button").setAttribute("title", `Sorting by ${SORT_LABELS[sortMode].toLowerCase()}. Change sorting order`);
    listLimit = 20;
    renderAssignments();
  });

  $("#load-more").addEventListener("click", () => {
    listLimit += 20;
    renderAssignments();
  });

  ["urgency", "importance", "workload"].forEach((key) => {
    $(`#weight-${key}`).addEventListener("input", (event) => {
      priorityWeights[key] = Number(event.target.value);
      saveJSON(STORAGE_KEYS.weights, priorityWeights);
      renderPriorityPanel();
      listLimit = 20;
      renderAssignments();
    });
  });

  $("#reset-weights").addEventListener("click", () => {
    priorityWeights = { ...DEFAULT_WEIGHTS };
    saveJSON(STORAGE_KEYS.weights, priorityWeights);
    renderPriorityPanel();
    renderAssignments();
    showToast("Priority weights reset to the defaults.");
  });

  $("#restore-recommendations").addEventListener("click", restoreAllScores);

  [assignmentList, $("#subject-assignment-list")].forEach((list) => {
    list.addEventListener("click", (event) => {
      const dismiss = event.target.closest("[data-dismiss-id]");
      const restore = event.target.closest("[data-restore-id]");
      if (dismiss) dismissScore(dismiss.dataset.dismissId);
      else if (restore) restoreScore(restore.dataset.restoreId);
    });
  });

  ["horizon", "capacity", "mode"].forEach((key) => {
    $(`#plan-${key}`).addEventListener("change", (event) => {
      const value = key === "mode" ? event.target.value : Number(event.target.value);
      planSettings = normalizePlanSettings({ ...planSettings, [key]: value });
      saveJSON(STORAGE_KEYS.planSettings, planSettings);
      renderPlan();
    });
  });

  $("#rebuild-plan").addEventListener("click", rebuildPlan);

  $("#resource-subject").innerHTML = `<option value="all">All subjects</option>${MOCK_SUBJECTS.map((subject) => `<option value="${escapeHTML(subject.id)}">${escapeHTML(subject.name)}</option>`).join("")}`;
  $("#resource-search").addEventListener("input", (event) => {
    resourceQuery = event.target.value.trim();
    renderResources();
  });
  $("#resource-subject").addEventListener("change", (event) => {
    resourceSubject = event.target.value;
    renderResources();
  });
  $("#resource-type-tabs").addEventListener("click", (event) => {
    const button = event.target.closest("[data-resource-type]");
    if (!button) return;
    resourceType = button.dataset.resourceType;
    renderResources();
  });
  $("#refresh-resources").addEventListener("click", refreshResources);
  $("#resource-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-open-resource]");
    if (!button) return;
    const resource = MOCK_RESOURCES.find((item) => item.id === button.dataset.openResource);
    if (resource) showToast(`“${resource.title}” is a simulated resource — no live file is attached in this prototype.`);
  });
  $("#open-subject-resources").addEventListener("click", () => {
    if (!activeSubjectId) return;
    resourceSubject = activeSubjectId;
    resourceType = "all";
    resourceQuery = "";
    $("#resource-search").value = "";
    $("#resource-subject").value = activeSubjectId;
    navigate("resources");
  });

  $("#bandwidth-toggle").addEventListener("click", () => {
    lowBandwidth = !lowBandwidth;
    applyLowBandwidth();
    saveJSON(STORAGE_KEYS.bandwidth, lowBandwidth);
    showToast(lowBandwidth
      ? "Low-bandwidth mode on. Decorative motion is paused and charts show as tables."
      : "Low-bandwidth mode off. Full visuals are back.");
  });

  $("#consent-toggle").addEventListener("change", (event) => {
    if (role !== "user" || !currentUser) {
      event.target.checked = !event.target.checked;
      return;
    }
    consent[currentUser.id] = { granted: event.target.checked, updatedAt: new Date().toISOString() };
    saveJSON(STORAGE_KEYS.consent, consent);
    renderConsent();
    showToast(event.target.checked
      ? "Progress shared with your advisor. You can revoke this any time."
      : "Sharing stopped. Your advisor can no longer see your progress.");
  });

  $("#chart-table-toggle").addEventListener("click", () => {
    const table = $("#weekly-table");
    const showTable = table.hidden;
    table.hidden = !showTable;
    $("#chart-table-toggle").setAttribute("aria-expanded", String(showTable));
    $("#chart-table-toggle").textContent = showTable ? "Hide table" : "View as table";
  });

  $("#load-sample-csv").addEventListener("click", () => handleImportText(buildSampleCSV()));
  $("#undo-import").addEventListener("click", undoImport);
  $("#csv-file").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => handleImportText(String(reader.result || ""));
    reader.onerror = () => setImportStatus("That file could not be read. Try again or use the sample file.", "is-error");
    reader.readAsText(file);
    event.target.value = "";
  });

  $("#calendar-grid").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-date]");
    if (!button) return;
    selectedDate = button.dataset.date;
    const selected = parseISODate(selectedDate);
    if (selected.getMonth() !== calendarMonth.getMonth() || selected.getFullYear() !== calendarMonth.getFullYear()) calendarMonth = new Date(selected.getFullYear(), selected.getMonth(), 1);
    renderCalendar();
  });

  $("#prev-month").addEventListener("click", () => {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
    selectedDate = toISODate(calendarMonth);
    renderCalendar();
  });
  $("#next-month").addEventListener("click", () => {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
    selectedDate = toISODate(calendarMonth);
    renderCalendar();
  });
  $("#today-button").addEventListener("click", () => {
    calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    selectedDate = toISODate(today);
    renderCalendar();
  });

  function closeNotifications() {
    notificationPanel.hidden = true;
    notificationButton.setAttribute("aria-expanded", "false");
  }

  notificationButton.addEventListener("click", () => {
    const open = notificationPanel.hidden;
    notificationPanel.hidden = !open;
    notificationButton.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".notification-wrap")) closeNotifications();
  });

  function closeSidebar() {
    const wasOpen = sidebar.classList.contains("is-open");
    sidebar.classList.remove("is-open");
    sidebarOverlay.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open sidebar");
    $("use", menuToggle).setAttribute("href", "#icon-menu");
    document.body.style.overflow = "";
    if (window.innerWidth <= 900) {
      sidebar.inert = true;
      sidebar.setAttribute("aria-hidden", "true");
      if (wasOpen) menuToggle.focus();
    } else {
      sidebar.inert = false;
      sidebar.removeAttribute("aria-hidden");
    }
  }

  menuToggle.addEventListener("click", () => {
    const open = !sidebar.classList.contains("is-open");
    sidebar.classList.toggle("is-open", open);
    sidebarOverlay.hidden = !open;
    sidebar.inert = !open;
    if (open) sidebar.removeAttribute("aria-hidden");
    else sidebar.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close sidebar" : "Open sidebar");
    $("use", menuToggle).setAttribute("href", open ? "#icon-close" : "#icon-menu");
    document.body.style.overflow = open ? "hidden" : "";
  });
  sidebarOverlay.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSidebar();
      closeNotifications();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeSidebar();
  });

  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.setAttribute("aria-pressed", String(dark));
    $("use", themeToggle).setAttribute("href", dark ? "#icon-sun" : "#icon-moon");
    $('meta[name="theme-color"]').setAttribute("content", dark ? "#101220" : "#6657e8");
  }

  const savedTheme = loadJSON(STORAGE_KEYS.theme, null);
  const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme);
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    saveJSON(STORAGE_KEYS.theme, nextTheme);
  });

  applyLowBandwidth();

  saveJSON(STORAGE_KEYS.assignments, assignments);
  closeSidebar();
  currentUser = getStoredUser();
  if (currentUser) {
    role = currentUser.role;
    showWorkspace();
  } else {
    showLogin();
  }

  function normalizeHash() {
    const raw = window.location.hash.replace(/^#\/?/, "");
    if (!raw || raw === "dashboard") return;
    if (raw.startsWith("subject/")) {
      const [prefix, ...segments] = raw.split("/");
      if (prefix === "subject") {
        const normalized = `#subject/${segments.join("/")}`;
        if (window.location.hash !== normalized) window.history.replaceState(null, "", normalized);
      }
    } else if (["assignments", "submissions", "calendar", "advisor", "plan", "resources"].includes(raw)) {
      window.history.replaceState(null, "", `#${raw}`);
    }
  }

  window.addEventListener("hashchange", () => {
    if (!currentUser) return;
    normalizeHash();
    applyHashRoute();
  });
})();
