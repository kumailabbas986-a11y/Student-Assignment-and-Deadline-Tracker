const test = require("node:test");
const assert = require("node:assert/strict");
const {
  addDays,
  toISODate,
  daysUntil,
  normalizeWeights,
  normalizePlanSettings,
  scoreAssignment,
  computePlan,
  splitCSVLine,
  parseCSV
} = require("../engine.js");

const TODAY = new Date(2026, 10, 30); // Monday 30 November 2026
const DEFAULT_WEIGHTS = { urgency: 50, importance: 30, workload: 20 };
const SUBJECTS = [
  { id: "hci", code: "HCI-501", shortName: "HCI" },
  { id: "math", code: "MATH-301", shortName: "Discrete" }
];

function assignment(overrides = {}) {
  return {
    id: "a1",
    subjectId: "hci",
    title: "Task",
    dueDate: "2026-12-02",
    priority: "medium",
    status: "pending",
    ...overrides
  };
}

function score(item, weights = DEFAULT_WEIGHTS, all = [item]) {
  return scoreAssignment(item, { weights, today: TODAY, assignments: all });
}

function plan(assignments, settings = {}, weights = DEFAULT_WEIGHTS) {
  return computePlan({ assignments, settings, weights, today: TODAY });
}

test("daysUntil counts calendar days from today", () => {
  assert.equal(daysUntil("2026-11-30", TODAY), 0);
  assert.equal(daysUntil("2026-11-29", TODAY), -1);
  assert.equal(daysUntil("2026-12-07", TODAY), 7);
});

test("completed work scores zero and is not ranked", () => {
  const result = score(assignment({ status: "completed" }));
  assert.equal(result.score, 0);
  assert.equal(result.reason, "Completed work is not ranked.");
});

test("overdue work reaches maximum urgency", () => {
  const result = score(assignment({ dueDate: "2026-11-20" }), { urgency: 100, importance: 0, workload: 0 });
  assert.equal(result.score, 100);
  assert.match(result.reason, /overdue/);
});

test("high priority outranks low priority on the same date", () => {
  const weights = { urgency: 0, importance: 100, workload: 0 };
  const high = score(assignment({ priority: "high" }), weights);
  const low = score(assignment({ priority: "low" }), weights);
  assert.ok(high.score > low.score);
});

test("a nearer deadline outranks a distant one", () => {
  const weights = { urgency: 100, importance: 0, workload: 0 };
  const near = score(assignment({ dueDate: "2026-12-01" }), weights);
  const far = score(assignment({ dueDate: "2026-12-20" }), weights);
  assert.ok(near.score > far.score);
});

test("changing weights flips the ranking", () => {
  const urgent = assignment({ dueDate: "2026-11-30", priority: "low" });
  const important = assignment({ dueDate: "2026-12-20", priority: "high" });
  const byUrgency = scoreAssignment(urgent, { weights: { urgency: 100, importance: 0, workload: 0 }, today: TODAY, assignments: [urgent] });
  const byImportance = scoreAssignment(important, { weights: { urgency: 100, importance: 0, workload: 0 }, today: TODAY, assignments: [important] });
  assert.ok(byUrgency.score > byImportance.score);

  const flippedA = scoreAssignment(urgent, { weights: { urgency: 0, importance: 100, workload: 0 }, today: TODAY, assignments: [urgent] });
  const flippedB = scoreAssignment(important, { weights: { urgency: 0, importance: 100, workload: 0 }, today: TODAY, assignments: [important] });
  assert.ok(flippedB.score > flippedA.score);
});

test("workload counts open tasks in the same week and ignores completed ones", () => {
  const target = assignment({ dueDate: "2026-12-02" });
  const peers = [
    assignment({ id: "b", dueDate: "2026-11-30" }),
    assignment({ id: "c", dueDate: "2026-12-04" }),
    assignment({ id: "d", dueDate: "2026-12-06" }),
    assignment({ id: "e", dueDate: "2026-12-01", status: "completed" })
  ];
  const result = score(target, { urgency: 0, importance: 0, workload: 100 }, [target, ...peers]);
  assert.equal(result.score, 60); // 4 open tasks × 15
  assert.match(result.reason, /4 open tasks that week/);
});

test("scores always stay integers between 0 and 100", () => {
  for (let offset = -40; offset <= 400; offset += 10) {
    const result = score(assignment({ dueDate: toISODate(addDays(TODAY, offset)) }));
    assert.ok(Number.isInteger(result.score), `score for offset ${offset} is not an integer`);
    assert.ok(result.score >= 0 && result.score <= 100, `score for offset ${offset} is out of range`);
  }
});

test("normalizeWeights falls back to defaults and clamps values", () => {
  assert.deepEqual(normalizeWeights(null), DEFAULT_WEIGHTS);
  assert.deepEqual(normalizeWeights({ urgency: "abc", importance: 250, workload: -5 }), { urgency: 0, importance: 100, workload: 0 });
});

test("normalizePlanSettings rejects invalid values and keeps valid ones", () => {
  assert.deepEqual(normalizePlanSettings(undefined), { horizon: 14, capacity: 2, mode: "latest" });
  assert.deepEqual(normalizePlanSettings({ horizon: 7, capacity: 3, mode: "earliest" }), { horizon: 7, capacity: 3, mode: "earliest" });
  assert.deepEqual(normalizePlanSettings({ horizon: "21", capacity: "4", mode: "other" }), { horizon: 21, capacity: 4, mode: "latest" });
});

test("plan covers the requested horizon starting today", () => {
  const result = plan([], { horizon: 7 });
  assert.equal(result.days.length, 7);
  assert.equal(result.days[0].key, "2026-11-30");
  assert.equal(result.days[6].key, "2026-12-06");
  assert.equal(result.total, 0);
});

test("plan never exceeds daily capacity", () => {
  const tasks = Array.from({ length: 10 }, (_, index) => assignment({ id: `t${index}`, title: `Task ${index}`, dueDate: "2026-12-10" }));
  const result = plan(tasks, { horizon: 14, capacity: 2 });
  for (const day of result.days) {
    assert.ok(day.tasks.length <= 2);
  }
  assert.equal(result.placed, 10);
  assert.equal(result.unplaced.length, 0);
});

test("plan never schedules a task after its due date", () => {
  const tasks = [
    assignment({ id: "today", dueDate: "2026-11-30" }),
    assignment({ id: "tomorrow", dueDate: "2026-12-01" }),
    assignment({ id: "three-days", dueDate: "2026-12-03" })
  ];
  const result = plan(tasks, { horizon: 14, capacity: 1 });
  result.days.forEach((day, index) => {
    day.tasks.forEach(({ assignment: item }) => {
      assert.ok(index <= daysUntil(item.dueDate, TODAY), `${item.id} scheduled after its due date`);
      assert.ok(day.key <= item.dueDate);
    });
  });
});

test("overdue tasks are scheduled on the first day", () => {
  const result = plan([assignment({ id: "late", dueDate: "2026-11-25" })], { horizon: 14, capacity: 1 });
  assert.equal(result.days[0].tasks[0].assignment.id, "late");
  assert.equal(result.unplaced.length, 0);
});

test("latest mode fills the due day, earliest mode fills from today", () => {
  const task = assignment({ id: "one", dueDate: "2026-12-05" });
  const latest = plan([task], { horizon: 14, capacity: 4, mode: "latest" });
  const earliest = plan([task], { horizon: 14, capacity: 4, mode: "earliest" });
  const latestIndex = latest.days.findIndex((day) => day.tasks.length > 0);
  const earliestIndex = earliest.days.findIndex((day) => day.tasks.length > 0);
  assert.equal(latest.days[latestIndex].key, "2026-12-05");
  assert.equal(earliest.days[earliestIndex].key, "2026-11-30");
});

test("tasks that cannot fit before their deadline are reported as unplaced", () => {
  const tasks = Array.from({ length: 5 }, (_, index) => assignment({ id: `t${index}`, title: `Task ${index}`, dueDate: "2026-11-30" }));
  const result = plan(tasks, { horizon: 14, capacity: 1 });
  assert.equal(result.placed, 1);
  assert.equal(result.unplaced.length, 4);
  assert.equal(result.total, 5);
  assert.equal(result.placed + result.unplaced.length, result.total);
});

test("completed and submitted work is excluded from the plan", () => {
  const tasks = [
    assignment({ id: "open" }),
    assignment({ id: "submitted", status: "submitted" }),
    assignment({ id: "done", status: "completed" })
  ];
  const result = plan(tasks, { horizon: 14, capacity: 2 });
  assert.equal(result.total, 1);
  const placed = result.days.flatMap((day) => day.tasks);
  assert.equal(placed.length, 1);
  assert.equal(placed[0].assignment.id, "open");
});

test("splitCSVLine keeps quoted commas and escaped quotes", () => {
  assert.deepEqual(splitCSVLine('A,"B, C","D ""E"""'), ["A", "B, C", 'D "E"']);
});

test("parseCSV imports valid rows with normalized fields", () => {
  const text = [
    "Title,SubjectCode,DueDate,Priority,Status",
    "Essay,HCI-501,2026-12-05,High,Pending",
    '"Group, presentation",MATH-301,2026-12-07,low,in-progress'
  ].join("\n");
  const result = parseCSV(text, { subjects: SUBJECTS, assignments: [], now: new Date(2026, 10, 30), idPrefix: "test" });
  assert.equal(result.empty, false);
  assert.equal(result.missing.length, 0);
  assert.equal(result.totalRows, 2);
  assert.equal(result.valid.length, 2);
  assert.equal(result.valid[0].subjectId, "hci");
  assert.equal(result.valid[0].priority, "high");
  assert.equal(result.valid[0].status, "pending");
  assert.equal(result.valid[0].semester, "Semester 2");
  assert.equal(result.valid[1].title, "Group, presentation");
  assert.deepEqual(result.valid.map((row) => row.id), ["test-0", "test-1"]);
});

test("parseCSV reports empty and header-only files", () => {
  assert.equal(parseCSV("", { subjects: SUBJECTS }).empty, true);
  const headerOnly = parseCSV("title,subjectCode,dueDate,priority,status", { subjects: SUBJECTS });
  assert.equal(headerOnly.empty, true);
  assert.equal(headerOnly.totalRows, 0);
});

test("parseCSV rejects a file with missing columns before importing anything", () => {
  const text = ["title,subjectCode,dueDate,priority", "Essay,HCI-501,2026-12-05,high"].join("\n");
  const result = parseCSV(text, { subjects: SUBJECTS });
  assert.deepEqual(result.missing, ["status"]);
  assert.equal(result.valid.length, 0);
  assert.equal(result.errors.length, 0);
});

test("parseCSV reports each malformed row and imports the good ones", () => {
  const text = [
    "title,subjectCode,dueDate,priority,status",
    "Bad date,HCI-501,12/12/2026,high,pending",
    "Unknown subject,ZZZ-999,2026-12-05,medium,pending",
    "Bad priority,MATH-301,2026-12-05,urgent,pending",
    ",MATH-301,2026-12-05,low,pending",
    "Good row,HCI-501,2026-12-08,medium,pending"
  ].join("\n");
  const result = parseCSV(text, { subjects: SUBJECTS });
  assert.equal(result.totalRows, 5);
  assert.equal(result.errors.length, 4);
  assert.deepEqual(result.errors.map((error) => error.row), [2, 3, 4, 5]);
  assert.equal(result.valid.length, 1);
  assert.equal(result.valid[0].title, "Good row");
});

test("parseCSV skips duplicates of existing assignments", () => {
  const existing = [assignment({ id: "existing", title: "Essay", dueDate: "2026-12-05" })];
  const text = ["title,subjectCode,dueDate,priority,status", "essay,HCI-501,2026-12-05,high,pending"].join("\n");
  const result = parseCSV(text, { subjects: SUBJECTS, assignments: existing });
  assert.equal(result.valid.length, 0);
  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0].problems[0], /duplicate/);
});

test("parseCSV flags overlapping deadlines without dropping the row", () => {
  const existing = [assignment({ id: "existing", title: "Original", dueDate: "2026-12-05" })];
  const text = ["title,subjectCode,dueDate,priority,status", "Second draft,HCI-501,2026-12-05,high,pending"].join("\n");
  const result = parseCSV(text, { subjects: SUBJECTS, assignments: existing });
  assert.equal(result.valid.length, 1);
  assert.equal(result.overlaps.length, 1);
  assert.equal(result.overlaps[0].existing, "Original");
});