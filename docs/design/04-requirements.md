# Requirements and Traceability — Adaptive University Learning Portal

Numbered requirements trace user needs (personas P1–P4) and scenarios (S1–S6) to screens, usability tasks (T1–T8) and verification. Automated verification refers to `tests/engine.test.js` (`npm test`, 24/24 passing); manual/audit verification refers to `evidence/accessibility/`.

Screen codes: `LOGIN`, `DASH` (#overview), `ASSIGN` (#assignments), `SUBJ` (#subject/<id>), `SUBM` (#submissions), `CAL` (#calendar), `PLAN` (#plan), `RES` (#resources), `ADV` (#advisor), `IMPORT` (admin panel), `DLG` (dialogs).

---

## Functional requirements

| ID | Requirement | Source | Screen | Task | Verification | Status |
|---|---|---|---|---|---|---|
| FR-01 | Users sign in as one of three roles; navigation, data and actions differ per role with no cross-role leakage | P1–P4, S1, S4, S6 | LOGIN, all | T1, T6, T7 | Manual role pass; role classes `role-*`; tests do not cover UI | Implemented |
| FR-02 | Dashboard shows the next actionable deadline with due date and human-readable days remaining | P1, S1 | DASH | T1 | Manual check; `daysUntil` test | Implemented |
| FR-03 | Each ranked assignment shows a 0–100 priority score and a short reason; completed/submitted work is excluded | P2, S2 | ASSIGN, SUBJ | T1, T5 | Tests: high priority outranks low; nearer outranks distant; overdue max urgency; completed scores zero; scores 0–100 | Implemented |
| FR-04 | Students tune urgency/stakes/workload weights, reset to defaults, and tuning persists across reloads | P2, S2 | ASSIGN | T5 | Tests: changing weights flips ranking; normalizeWeights clamps; manual reload check | Implemented |
| FR-05 | Study plan respects horizon (7/14/21), daily capacity (1–4), strategy (latest/earliest), never schedules after the due date, and reports unplaced tasks | P2, S3, S5 | PLAN | T3, T8 | Tests: horizon, capacity, never after due, overdue first, latest vs earliest, unplaced, excludes completed/submitted | Implemented |
| FR-06 | Assignment lifecycle: pending → in-progress → submitted → completed, with derived overdue and extension-requested states shown as text | P1, P2, S5 | ASSIGN, SUBJ, SUBM | T2, T4 | Manual state pass; status labels in UI | Implemented |
| FR-07 | Submitting requires confirmation, records a submission note and timestamp, and lists the item on Submissions | P1, S1 | SUBJ, DLG, SUBM | T2 | Manual; submission fields in mock data + UI | Implemented |
| FR-08 | Overdue work can request an extension; an admin can approve it; the plan can be rebuilt afterwards | P1, S5 | ASSIGN, SUBJ | T4 | Manual; extension fields in UI | Implemented |
| FR-09 | Dismissed recommendations can be hidden and restored; dismissal persists in the browser | P2 | ASSIGN | T5 | Manual | Implemented |
| FR-10 | Calendar shows a month grid with today highlighted and deadlines marked, with month navigation | P1, S1 | CAL | T1 | Manual | Implemented |
| FR-11 | Resource search filters by text, subject and type, shows an empty state, and labels previews as simulated | P2 | RES | T2 (explore) | Manual | Implemented |
| FR-12 | Advisor sees only students who granted consent; the student sees what is shared and can revoke; revocation is immediate; consent is timestamped | P3, S4 | DASH, ADV | T6 | Manual two-role pass | Implemented |
| FR-13 | Admin CSV merge: validates required columns; imports good rows; reports malformed rows by row number and reason; skips duplicates; flags overlaps without dropping rows; never overwrites existing plans; supports undo | P4, S6 | IMPORT, ASSIGN | T7 | Tests: splitCSVLine, valid rows, empty/header-only, missing columns, malformed rows, duplicates, overlaps | Implemented |
| FR-14 | Admin creates, edits and deletes assignments with validation and confirmation | P4 | ASSIGN, DLG | T7 (pre-step) | Manual | Implemented |
| FR-15 | Global search finds subjects and assignments from the topbar | P2 | topbar | T5 | Manual | Implemented |
| FR-16 | Low-bandwidth mode removes heavy decoration/animations, persists across reloads, and is announced with `aria-pressed` | P2, constraint cards | topbar | T8 | Manual + Lighthouse/low-bandwidth pass | Implemented |
| FR-17 | Light/dark theme toggles and persists | P1 | topbar | T1 | Manual; contrast audited in both themes | Implemented |
| FR-18 | Empty, loading, success, failure and recovery states exist for lists, search, plan, import and dialogs; simulated services are labelled on screen | Brief C.2, P1/P2 | all | T2, T3, T7 | Manual inventory (`05-information-architecture.md`); audit | Implemented |

## Non-functional requirements

| ID | Requirement | Source | Verification | Status |
|---|---|---|---|---|
| NFR-01 | Data persists in localStorage with documented, versioned keys and a data dictionary | Brief C.2 | `data/README.md`; manual reload | Implemented |
| NFR-02 | 100+ realistic synthetic records generated deterministically by script (138 assignments, 63 resources) | Brief C.2 | `data/README.md`; seeded LCG | Implemented |
| NFR-03 | Core logic is a pure, testable engine shared by browser and Node, with 10+ automated tests | Brief C.4 | `engine.js`; 24/24 tests | Implemented |
| NFR-04 | Search/filter and plan rebuild stay responsive with 100+ records on a mid-range laptop | P2 | Manual performance check (to record in evaluation) | To verify |

## Accessibility requirements (WCAG 2.2 AA)

| ID | Requirement | Source | Verification | Status |
|---|---|---|---|---|
| ACC-01 | Text contrast ≥ 4.5:1, large text/controls ≥ 3:1, in light and dark themes | Brief C.5 | axe 1,671 → 0 contrast nodes; Lighthouse 0.94 → 1.00 (`evidence/accessibility/`) | Implemented |
| ACC-02 | Full keyboard operation with visible focus, logical order, no traps; dialogs trap and restore focus; skip link present | P1 | Keyboard pass; audit README | Implemented |
| ACC-03 | Semantic landmarks, one h1 per view (visible or sr-only), labelled controls and icon-only buttons | P1 | axe: 24 → 0 missing-h1; 0 violations after | Implemented |
| ACC-04 | Status and priority are never conveyed by colour alone; text labels accompany colour | P1, brief C.5 | Visual check; status text in markup | Implemented |
| ACC-05 | Usable at 200% zoom and 360 px width without horizontal scroll; touch targets ≥ 44 px | P1, D3/D6 cards | Manual responsive pass | Implemented |
| ACC-06 | Respects reduced motion; low-bandwidth mode also removes animation | P2, brief C.5 | Manual with `prefers-reduced-motion` | Implemented |
| ACC-07 | Charts have an accessible name and a text/table alternative | Brief C.3 | Chart aria-label + weekly table | Implemented |
| ACC-08 | Short screen-reader pass of the core journey documented (NVDA/VoiceOver) | Brief C.5 | Not yet performed | Outstanding |

## Computer Graphics and ethics requirements

| ID | Requirement | Source | Verification | Status |
|---|---|---|---|---|
| CG-01 | At least one code-generated graphic that serves a task, with palette/hierarchy/scale/transform/animation rationale, a text alternative, a reduced-motion version, and one misleading-graphic avoided | Brief C.3 | Code-generated SVG weekly workload chart with zero-based axis, dynamic aria-label, table alternative, fade animation disabled under reduced motion, low-bandwidth table mode (`07-cg-component.md`) | Implemented |
| ETH-01 | Synthetic data labelled; no shaming language; estimated progress never presented as verified grades; advisor visibility gated by revocable consent | Brief C.7, P3 | Copy review; consent model; data dictionary | Implemented |

---

## Traceability summary

- **Scenarios → requirements:** S1 (FR-02, FR-10), S2 (FR-03, FR-04), S3 (FR-05), S4 (FR-12), S5 (FR-06, FR-08), S6 (FR-13).
- **Requirements → tasks:** every FR maps to at least one of T1–T8; ACC-08 and CG-01 are covered by the audit/CG work rather than a usability task.
- **Requirements → automated tests:** FR-03, FR-04, FR-05 and FR-13 are covered by 24 `node:test` cases; UI-only requirements are verified manually and will be reported in the usability findings table.
- **Known gaps:** NFR-04 (performance measurement) and ACC-08 (screen-reader pass) are outstanding; CG-01 needs the written C.3 analysis and possibly a stronger graphic. These are tracked, not hidden.