# Hurdle Log — Project 01

| Field | Value |
| --- | --- |
| Course | Human-Computer Interaction & Computer Graphics (5th Semester) |
| Project | 01 — Adaptive University Learning Portal |
| Author | Muhammad Kumail Abbas |
| Repository | `Student-Assignment-and-Deadline-Tracker` (private) |
| Last updated | 2026-11-30 |

Five entries below are written from artefacts that exist in the repository: source
code, tests, audit files and the fixture. Entries H6 and H7 are reserved for the
recorded Constraint Cards and the Break-it Week responses; they are left open
because those events have not produced evidence yet. Nothing here is invented.

## Summary

| # | Hurdle | What broke | What I tried | What worked / failed | What I learned | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | Transparent recommendation engine (technical hurdle) | Priority was one opaque number; no explanation, tuning, persistence or tests | Pure scoring function with three 0–100 parts, weighted average, per-part points, reason string, sliders, reset, saved weights | Worked: weights flip the ranking, scores stay 0–100. All-zero weights needed a guard | Explainability is a data-model decision, not a tooltip | `engine.js` 38–49, 70–96; tests 74–110; `index.html` 299–321; commits `d3a4891`, `b263291` |
| H2 | Early-warning flags vs student privacy (conflict hurdle) | An advisor can see deadlines, completion and flags by default; opt-out is not consent | Per-student consent record, gate before computing anything, restricted card, explicit student copy, instant revoke | Worked: no record = not shared, revoke hides immediately. Limit: enforcement is client-side | Gate access to data, not just its visibility | `script.js` 342, 886–945; scenario S4; ETH-01; task T6; commit `a835c44` |
| H3 | Week 12 change request: two semesters merged (malformed CSV, overlapping schedules) | A merge could overwrite plans; one bad row could abort the file; duplicate/overlap rules undefined | Header check first, per-row validation with row numbers, skip duplicates, flag overlaps but keep rows, backup + undo | Worked: 17-row messy fixture imports 13, skips 4, flags 2 overlaps. First fixture was unrealistic and proved nothing | The fixture is part of the test | `engine.js` 158–231; 7 parser tests; `evidence/usability/fixtures/messy-semester2.csv`; commit `b263291` |
| H4 | Accessibility audit (WCAG 2.2 AA) | Lighthouse 0.94; 1,671 contrast nodes and 24 missing `h1` nodes in axe | Retuned colour tokens, `--primary-fill` for white text on fills, removed calendar opacity, sr-only `h1` in six views, rescanned 38 states in both themes | Worked: 0 axe violations, Lighthouse 1.00, dialog focus trap verified. Limit: no screen-reader pass yet | Fix design tokens, not individual components | `evidence/accessibility/`; commits `89deadc`, `5320084` |
| H5 | Accessible weekly workload chart (CG component) | Old bars were normalised to the busiest day with a minimum height and no axis: 0 looked like 1, 1 like 5 | Code-generated zero-based SVG, labelled ticks, stacked bars, today pill, table alternative, dynamic label, reduced-motion fade | Worked: 0 renders as 0, contrast checked in both themes. Animating `fill-opacity` caused axe false positives | A chart is honest when its scale is visible; the table is the real alternative | `docs/design/07-cg-component.md`; `script.js` `renderWeeklyChart`; `style.css` `.chart-*` |
| H6 | Constraint Cards (D__ / E__) — open | Not yet evidenced: the instructor's recorded card draw and the T8 run under that condition are needed | Condition table for D1–D6 and E1–E6 is prepared; prototype already has keyboard-only, 200% zoom, reduced motion and low-bandwidth paths | — | — | `evidence/usability/task-scripts.md` (T8, prepared) |
| H7 | Break-it Week report response — open | No peer report received yet | Response format prepared: reproduce, root cause, change, retest, commit | — | — | Pending |

## H1 — A recommendation a student can see, tune and explain

**Context.** Project 01's technical hurdle: a rule-based scoring function whose
weights the student can see, tune and reset, persisted between sessions.

**What broke.** The first working ranking was a single opaque priority number
computed inside the rendering code. The student could reorder the list but could
not tell why an item was first, could not change what mattered to them, and the
number could not be tested without a browser.

**What I tried.**

1. Moved scoring into `engine.js` as a pure function, usable in the browser and
   by the Node test runner.
2. Three parts, each scored 0–100: deadline pressure from days remaining
   (100 when overdue down to 5 beyond four weeks), stakes from priority
   (100/60/30), and weekly workload (15 points per open task that week, capped
   at 100).
3. Weighted average: each part contributes `value × weight ÷ sum of weights`, the
   total is rounded, and the function returns the per-part points and a
   plain-language reason built from the same inputs.
4. Three range sliders (0–100, step 5, defaults 50/30/20) with a Reset button;
   the tuned weights are stored under `deadline-tracker-weights-v1` and clamped
   on load.
5. One line of on-screen explanation of the formula next to the sliders.

**What worked.** `changing weights flips the ranking` proves the tuning is real:
the same two assignments swap order when urgency is traded for stakes.
`scores always stay integers between 0 and 100` sweeps deadlines from 40 days
past to 400 days ahead. Persistence survives a reload.

**What failed or needed guarding.** All three sliders can be set to 0, which
divides by zero; the weighted sum is guarded and returns 0 instead of `NaN`.
Completed work is excluded from ranking rather than sorted to the bottom with a
score of 0, and the reason string is generated from the same parts as the score
so the two cannot drift apart.

**What I learned.** Explainability is not a tooltip added afterwards; it is a
property of the data model. If the score is a weighted sum, the explanation must
be the same weighted sum, exposed.

**Evidence.** `engine.js` 38–49 (`normalizeWeights`) and 70–96
(`scoreAssignment`); `tests/engine.test.js` 74–110; `index.html` 299–321
(sliders, outputs, reset, explanation); commits `d3a4891` (engine) and `b263291`
(tests).

## H2 — Advisors want flags, students want privacy

**Context.** Project 01's conflict hurdle: early-warning flags must exist for
advisors, but nothing may be shown without clear, revocable consent.

**What broke.** Progress data is the same data that produces early-warning flags
(overdue count, completion percentage, deadlines in the next three days). Any
advisor screen that renders progress by default exposes all of it, and a
"hide it with a checkbox" model still computes and displays derived values.

**What I tried.**

1. A consent record per student, `{ granted, updatedAt }`, stored under
   `deadline-tracker-consent-v1`. A missing record means *not shared*.
2. A single gate, `hasSharedProgress`, checked before the advisor render computes
   anything. When it is false the advisor gets a locked card that says only that
   the student has not granted access.
3. The student's own control states the consequence in plain words: "Off. Your
   advisor sees nothing." When on, it shows since when and says the advisor can
   see it; revoking is the same switch.
4. The advisor header shows "N of M students sharing", so the advisor knows when
   data is absent by permission rather than by absence of problems.

**What worked.** Privacy by default, an explicit opt-in, and instant revocation:
flipping the switch re-renders the advisor's restricted card on the next visit,
and no flags are computed for a non-consenting student.

**What failed or remains limited.** The permission model is enforced in the
client only. A production deployment needs server-side authorisation, an audit
trail of grants and revocations, and per-advisor scope; this is documented as a
simulated boundary in the architecture.

**What I learned.** Consent has to gate access to the data, not just its
visibility. If the percentage is computed and then hidden, the privacy claim is
cosmetic.

**Evidence.** `script.js` 342 (`hasSharedProgress`), 886–898 (student control),
901–945 (advisor render and restricted state); scenario S4; requirement ETH-01;
usability task T6; commit `a835c44`.

## H3 — Week 12 change request: merge two semesters without losing a plan

**Context.** Two semesters of data are merged. One course now has two overlapping
deadline schedules, and a malformed CSV must be handled without losing existing
plans.

**What broke.** A naive merge overwrites or duplicates records, and a single bad
row can abort the import after the file has already been partially applied. The
rules for "duplicate" and "overlap" were undefined, so the report could not tell
the administrator what happened.

**What I tried.**

1. Validate the header before touching any data; if a required column is missing,
   import nothing and say which column is missing.
2. Validate every row independently and report the row number and every problem:
   empty title, empty or unknown subject code, date not `YYYY-MM-DD`, date that
   looks valid but is not real (`2026-31-12`), unknown priority, unknown status.
3. Skip a row only when it duplicates an existing assignment (same subject,
   title and date); flag an overlap when a different assignment already sits on
   the same subject and date, but keep the incoming row.
4. Tag imported rows as Semester 2, record `importedAt`, and keep existing plans
   untouched — the merge appends.
5. Save the pre-import state under `deadline-tracker-import-backup-v1` and offer
   Undo, which restores the previous arrays exactly and says so.

**What worked.** The deliberately messy fixture
(`evidence/usability/fixtures/messy-semester2.csv`, 17 data rows) now produces
13 imported, 4 skipped with reasons (row 5 impossibly dated, row 7 no title,
row 12 priority "urgent", row 14 duplicate of an existing assignment) and
2 flagged overlaps (rows 4 and 13), which is the report the administrator needs.
Undo restores the pre-import state.

**What failed first.** My first fixture assumed the parser detected duplicate
rows *inside* the file. It does not: duplicates are checked against existing
assignments, which is the merge case that matters. The parser accepted the
fixture, which proved nothing. I rewrote the fixture around a real duplicate of a
curated assignment and re-ran it. The counts above come from that run.

**What I learned.** The fixture is part of the test. A parser can pass a file you
invented for it and still fail the file an instructor sends.

**Evidence.** `engine.js` 158–231 (`parseCSV`); seven parser tests in
`tests/engine.test.js` (quoted commas, valid rows, empty/header-only, missing
columns, malformed rows, duplicates, overlaps); the fixture above; commit
`b263291`.

### Change-request impact analysis (48-hour response)

| Area | Impact | Mitigation |
| --- | --- | --- |
| Requirements | FR-13 (CSV merge) extended: overlap flagging, duplicate skipping, undo | Traceability row FR-13 updated in `docs/design/04-requirements.md` |
| Engine | New `parseCSV`, `splitCSVLine`, `IMPORT_COLUMNS`, `IMPORT_STATUSES`; no change to scoring or planning | Parser kept pure and tested separately from the UI |
| Data model | Imported rows gain `semester`, `importedAt`, `notes`; existing records untouched | Additive fields only; no migration required |
| Storage | New key `deadline-tracker-import-backup-v1` | Undo restores the exact previous arrays |
| UI | Import dialog, per-row report, overlap list, Undo | Report shows imported / skipped / overlaps with row numbers |
| Tests | Seven parser tests added; suite now 24 | `npm test` passes 24/24 |
| Unaffected | Scoring, study-plan scheduler, advisor consent, chart | Verified by re-running the full suite after the change |

## H4 — The accessibility audit that failed first

**Context.** WCAG 2.2 AA target, with automated evidence before and after.

**What broke.** The first audit failed broadly, not in one place. Lighthouse gave
the login page 0.94 with the submit button at 2.92:1 in dark theme. axe reported
1,671 colour-contrast nodes and 24 "page has no h1" nodes across the scanned
states. The worst pairs were semantic colours: amber tags 2.15:1, green tags
2.58:1, red overdue labels 3.83:1, and muted calendar days at 2.08:1 in dark
theme.

**What I tried.**

1. Retuned the design tokens rather than patching components: darker accents in
   light theme (`--text-faint #626a7d`, primary `#5f50df`, amber `#9a6512`,
   green `#0c7357`, cyan `#0d6e75`, red `#c63a4f`, blue `#2360c9`), and a darker
   dark-theme `--text-faint #8a92a8`.
2. Added `--primary-fill` / `--primary-fill-hover` so white text on filled
   buttons, today's calendar number and the chart's today pill pass in both
   themes.
3. Removed the 0.48 opacity on calendar days outside the month.
4. Added a visually hidden `h1` to the six views that only had `h2` titles.
5. Rescanned 38 state/theme combinations (login, three roles, every route,
   dialogs, import report; light and dark) and re-ran Lighthouse.

**What worked.** axe: 0 violations across all 38 scans. Lighthouse: 1.00, no
failing audits. Keyboard: Tab stays inside the open dialog through a 14-step
cycle, Escape closes it, fields receive focus on open, the skip link works.

**What failed or remains limited.** Automated tools cannot verify screen-reader
output or 200% zoom; the NVDA pass is still the outstanding item. A toast scanned
mid-fade can report blended colours, a transient state rather than a stable one.

**What I learned.** Contrast failures cluster in tokens, so fix the tokens. And
one scan per screen is not an audit: every state, in both themes, has to pass.

**Evidence.** `evidence/accessibility/README.md` with before/after tables and
raw `axe-scans-before.json`, `axe-scans-after.json`,
`lighthouse-login-before.json`, `lighthouse-login-after.json`; commits `89deadc`
(fix) and `5320084` (evidence).

## H5 — A chart that looked informative and was not

**Context.** The mandatory Computer Graphics component: a code-generated graphic
that serves the deadline task.

**What broke.** The first chart drew CSS bars normalised to the busiest day, with
a minimum height and no axis. A day with one deadline and a day with five looked
nearly the same, and a day with none still showed a stub. For a student deciding
where the week's work is, that is a misleading graphic, and for assistive
technology it was decoration.

**What I tried.**

1. Rebuilt the chart as a code-generated SVG with a zero baseline, labelled
   ticks on a rounded "nice" ceiling, and heights proportional to the labelled
   scale — no minimum height, so 0 renders as 0.
2. Stacked pending and completed deadlines per day, kept the today marker as a
   pill, and rounded bar tops with a `clipPath` (no 3D, rotation or truncation).
3. Added a real table alternative behind "View as table", a dynamic `aria-label`
   summarising the week, and `aria-hidden` on the decorative SVG.
4. A 320 ms staggered opacity fade, disabled entirely under reduced motion, and
   in low-bandwidth mode the chart is replaced by the table.
5. Computed contrast for every chart colour in both themes (pending 5.68 light /
   5.76 dark, completed 5.82 / 8.95, ticks 5.42 / 5.43, today label 5.68).

**What worked.** The chart is readable at a glance, the table carries the exact
counts, and the suite still passes 24/24 because the chart is presentation only.

**What failed or needed guarding.** Animating `fill-opacity` made axe treat
transparent bars as low-contrast text; the fade now animates the group's opacity
instead, and the empty-bar case never animates colour. The chart shows one week
only; there is no drill-down from a bar to that day's assignments (the calendar
is the path for that).

**What I learned.** A chart is honest when its scale is visible and zero is
zero. The accessible alternative is the table, not the `aria-label`.

**Evidence.** `docs/design/07-cg-component.md` (choices, contrast table,
misleading-graphic comparison, verification); `script.js` `renderWeeklyChart`;
`style.css` `.chart-*` rules; rendered and checked at a 659 px viewport in light
and dark themes.

## H6 — Constraint Cards (open, needs the recorded draw)

Week 10 requires one Design card and one Engineering card, recorded by the
instructor, with the core journey working under both. The prototype already
supports the conditions the deck tests: keyboard-only operation with visible
focus and a dialog trap, 200% zoom, reduced motion, low-bandwidth mode, and text
status alongside colour. The T8 script in `evidence/usability/task-scripts.md`
has a condition table for D1–D6 and E1–E6 so the run can be executed the moment
the cards are known.

This entry stays open until the card numbers, the T8 run notes and a screenshot
of the core journey under that condition can be attached. Writing it before the
draw would be fabrication.

## H7 — Break-it Week (open, no report received yet)

The response format is ready: reproduce the reported failure, identify the root
cause, state the change and commit, and show the retest result. When a peer
report arrives, it becomes an entry here and a row in the usability findings
log if it is also a usability issue.

## What this log still needs

- H6: the instructor's card draw (D__ / E__), the T8 session notes and
  screenshots.
- H7: at least one Break-it report and the response.
- H4: the NVDA screen-reader pass, which also closes ACC-08.

The handbook requires at least six entries. Five are evidenced above and two
slots are reserved, so the log is honest about what is missing rather than
padded.