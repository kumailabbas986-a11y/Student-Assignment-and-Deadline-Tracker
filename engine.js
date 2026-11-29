/* Pure logic shared by the browser app and the Node test suite.
   No DOM, no storage: every function takes its inputs as arguments. */
(function (global, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (global) global.TrackerEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_WEIGHTS = { urgency: 50, importance: 30, workload: 20 };
  const PLAN_HORIZONS = [7, 14, 21];
  const PLAN_CAPACITIES = [1, 2, 3, 4];
  const IMPORT_COLUMNS = ["title", "subjectCode", "dueDate", "priority", "status"];
  const IMPORT_STATUSES = ["pending", "in-progress", "submitted", "completed"];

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

  function daysUntil(value, today) {
    return Math.round((startOfDay(parseISODate(value)) - startOfDay(today)) / 86400000);
  }

  function normalizeWeights(value) {
    const source = value && typeof value === "object" ? value : {};
    const clamp = (number) => {
      const numeric = Number(number);
      return Number.isFinite(numeric) ? Math.min(100, Math.max(0, Math.round(numeric))) : 0;
    };
    return {
      urgency: source.urgency === undefined ? DEFAULT_WEIGHTS.urgency : clamp(source.urgency),
      importance: source.importance === undefined ? DEFAULT_WEIGHTS.importance : clamp(source.importance),
      workload: source.workload === undefined ? DEFAULT_WEIGHTS.workload : clamp(source.workload)
    };
  }

  function normalizePlanSettings(value) {
    const source = value && typeof value === "object" ? value : {};
    const horizon = PLAN_HORIZONS.includes(Number(source.horizon)) ? Number(source.horizon) : 14;
    const capacity = PLAN_CAPACITIES.includes(Number(source.capacity)) ? Number(source.capacity) : 2;
    const mode = source.mode === "earliest" ? "earliest" : "latest";
    return { horizon, capacity, mode };
  }

  function workloadInWeek(assignment, allAssignments) {
    const due = parseISODate(assignment.dueDate);
    const monday = addDays(due, -((due.getDay() + 6) % 7));
    const sunday = addDays(monday, 6);
    return allAssignments.filter((item) => {
      if (item.status === "completed") return false;
      const itemDue = parseISODate(item.dueDate);
      return itemDue >= monday && itemDue <= sunday;
    }).length;
  }

  function scoreAssignment(assignment, context) {
    const weights = context && context.weights ? context.weights : DEFAULT_WEIGHTS;
    const today = context && context.today ? context.today : new Date();
    const allAssignments = context && Array.isArray(context.assignments) ? context.assignments : [assignment];

    if (assignment.status === "completed") {
      return { score: 0, parts: [], reason: "Completed work is not ranked." };
    }

    const days = daysUntil(assignment.dueDate, today);
    const urgency = days < 0 ? 100 : days === 0 ? 95 : days === 1 ? 85 : days <= 3 ? 70 : days <= 7 ? 50 : days <= 14 ? 30 : Math.max(5, 20 - Math.floor(days / 5));
    const importance = { high: 100, medium: 60, low: 30 }[assignment.priority] ?? 50;
    const loadCount = workloadInWeek(assignment, allAssignments);
    const workload = Math.min(100, loadCount * 15);
    const total = weights.urgency + weights.importance + weights.workload;
    const parts = [
      { label: "Deadline pressure", value: urgency, weight: weights.urgency },
      { label: "Stakes", value: importance, weight: weights.importance },
      { label: "Weekly workload", value: workload, weight: weights.workload }
    ].map((part) => ({ ...part, points: total ? (part.value * part.weight) / total : 0 }));
    const score = Math.round(parts.reduce((sum, part) => sum + part.points, 0));
    const dueText = days < 0
      ? `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`
      : days === 0 ? "due today" : `due in ${days} day${days === 1 ? "" : "s"}`;
    const reason = `${dueText}; ${assignment.priority} priority; ${loadCount} open task${loadCount === 1 ? "" : "s"} that week.`;
    return { score, parts, reason };
  }

  function computePlan(input) {
    const assignments = Array.isArray(input.assignments) ? input.assignments : [];
    const settings = normalizePlanSettings(input.settings);
    const weights = normalizeWeights(input.weights);
    const today = input.today || new Date();
    const days = Array.from({ length: settings.horizon }, (_, offset) => {
      const date = addDays(startOfDay(today), offset);
      return { key: toISODate(date), date, tasks: [] };
    });

    const tasks = assignments
      .filter((assignment) => assignment.status !== "completed" && assignment.status !== "submitted")
      .map((assignment) => ({
        assignment,
        rank: scoreAssignment(assignment, { weights, today, assignments }),
        latestIndex: Math.max(0, daysUntil(assignment.dueDate, today))
      }))
      .sort((a, b) => b.rank.score - a.rank.score || a.assignment.dueDate.localeCompare(b.assignment.dueDate));

    const unplaced = [];
    tasks.forEach((item) => {
      const lastIndex = Math.min(settings.horizon - 1, item.latestIndex);
      const indexes = Array.from({ length: lastIndex + 1 }, (_, offset) => (
        settings.mode === "earliest" ? offset : lastIndex - offset
      ));
      const target = indexes.find((index) => days[index].tasks.length < settings.capacity);
      if (target === undefined) {
        unplaced.push(item);
        return;
      }
      days[target].tasks.push(item);
    });

    return { days, unplaced, placed: tasks.length - unplaced.length, total: tasks.length };
  }

  function splitCSVLine(line) {
    const values = [];
    let current = "";
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];
      if (character === '"') {
        if (quoted && line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if (character === "," && !quoted) {
        values.push(current);
        current = "";
      } else {
        current += character;
      }
    }
    values.push(current);
    return values;
  }

  function parseCSV(text, options) {
    const subjects = Array.isArray(options.subjects) ? options.subjects : [];
    const assignments = Array.isArray(options.assignments) ? options.assignments : [];
    const now = options.now instanceof Date ? options.now : new Date();
    const idPrefix = options.idPrefix || `import-${now.getTime()}`;
    const lines = String(text).replace(/\r\n?/g, "\n").split("\n").map((line) => line.trim()).filter(Boolean);

    if (lines.length < 2) {
      return { empty: true, missing: [], totalRows: Math.max(0, lines.length - 1), valid: [], errors: [], overlaps: [] };
    }

    const header = splitCSVLine(lines[0]).map((value) => value.trim().toLowerCase());
    const missing = IMPORT_COLUMNS.filter((column) => !header.includes(column.toLowerCase()));
    if (missing.length) {
      return { empty: false, missing, totalRows: lines.length - 1, valid: [], errors: [], overlaps: [] };
    }

    const indexes = Object.fromEntries(IMPORT_COLUMNS.map((column) => [column, header.indexOf(column.toLowerCase())]));
    const errors = [];
    const overlaps = [];
    const valid = [];

    lines.slice(1).forEach((line, position) => {
      const row = splitCSVLine(line);
      const rowNumber = position + 2;
      const value = (column) => (row[indexes[column]] || "").trim();
      const title = value("title");
      const code = value("subjectCode").toUpperCase();
      const dueDate = value("dueDate");
      const priority = value("priority").toLowerCase();
      const status = value("status").toLowerCase();
      const subject = subjects.find((item) => item.code.toUpperCase() === code);
      const problems = [];

      if (!title) problems.push("title is empty");
      if (!code) problems.push("subjectCode is empty");
      else if (!subject) problems.push(`unknown subject code "${code}"`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) problems.push("dueDate must use YYYY-MM-DD");
      else if (Number.isNaN(parseISODate(dueDate).getTime())) problems.push("dueDate is not a real date");
      if (!["high", "medium", "low"].includes(priority)) problems.push("priority must be high, medium or low");
      if (!IMPORT_STATUSES.includes(status)) problems.push("status is not recognised");

      if (problems.length) {
        errors.push({ row: rowNumber, title: title || "(no title)", problems });
        return;
      }

      const duplicate = assignments.some((assignment) => assignment.subjectId === subject.id
        && assignment.title.toLowerCase() === title.toLowerCase()
        && assignment.dueDate === dueDate);
      if (duplicate) {
        errors.push({ row: rowNumber, title, problems: ["duplicate of an existing assignment — skipped"] });
        return;
      }

      const overlap = assignments.find((assignment) => assignment.subjectId === subject.id && assignment.dueDate === dueDate);
      if (overlap) overlaps.push({ row: rowNumber, title, subject: subject.shortName, dueDate, existing: overlap.title });

      valid.push({
        id: `${idPrefix}-${position}`,
        subjectId: subject.id,
        title,
        dueDate,
        priority,
        status,
        notes: "Merged from the Semester 2 CSV import.",
        semester: "Semester 2",
        importedAt: now.toISOString(),
        createdAt: now.toISOString()
      });
    });

    return { empty: false, missing: [], totalRows: lines.length - 1, valid, errors, overlaps };
  }

  return {
    DEFAULT_WEIGHTS,
    IMPORT_COLUMNS,
    IMPORT_STATUSES,
    startOfDay,
    addDays,
    toISODate,
    parseISODate,
    daysUntil,
    normalizeWeights,
    normalizePlanSettings,
    workloadInWeek,
    scoreAssignment,
    computePlan,
    splitCSVLine,
    parseCSV
  };
});