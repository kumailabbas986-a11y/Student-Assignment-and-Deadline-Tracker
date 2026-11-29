# Heuristic Evaluation Checklist (Nielsen's 10)

Two peers evaluate independently using this checklist, then consolidate findings. Each reviewer should use the app for 20–30 minutes as **student, advisor and admin**, completing at least T2, T3, T6 and T7 from `task-scripts.md`, before filling the table.

**Reviewer:** R1 / R2 (circle) · Name: ______________ · Date: ____________
**Severity:** 0 not a problem · 1 cosmetic · 2 minor · 3 major · 4 catastrophic

For each check: **P** = pass, **I** = issue (record severity, location, evidence), **N/A**.

## H1 — Visibility of system status

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 1.1 | Priority score and its reason are visible on ranked cards | | |
| 1.2 | Plan status, import status and toasts announce results (`aria-live`/role=status) | | |
| 1.3 | Loading placeholders appear for plan/resource rendering; success/failure is distinguishable | | |
| 1.4 | Current role, page and filter state are always visible | | |

## H2 — Match between system and the real world

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 2.1 | Words match student language ("Study plan", "Semester 2", "Due", "Overdue"), not internal jargon | | |
| 2.2 | Dates are unambiguous (day, month, year) and days-remaining is human-readable | | |
| 2.3 | Priority labels (high/medium/low) and status labels match academic practice | | |
| 2.4 | Simulated features (demo accounts, CSV merge, resource previews) are labelled as simulations | | |

## H3 — User control and freedom

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 3.1 | Destructive actions (delete, submit, import) confirm and offer undo where suitable | | |
| 3.2 | Dismissed recommendations can be restored in one action | | |
| 3.3 | Weights can be reset to defaults; plan settings can be changed and rebuilt | | |
| 3.4 | Dialogs can be cancelled with Escape/Close and focus returns to the trigger | | |
| 3.5 | Advisor consent can be revoked immediately; logout is always available | | |

## H4 — Consistency and standards

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 4.1 | Same actions use the same labels/icons in every view | | |
| 4.2 | Status vocabulary is consistent (Pending / In progress / Submitted / Completed / Overdue) | | |
| 4.3 | Header hierarchy and card structure are consistent across screens | | |
| 4.4 | Icon-only controls have accessible names and visible tooltips | | |

## H5 — Error prevention

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 5.1 | Submit and delete require explicit confirmation | | |
| 5.2 | Assignment form validates before saving (title, subject, date, priority) | | |
| 5.3 | Import validates columns before touching data and never overwrites plans | | |
| 5.4 | Reset weights is disabled at defaults; duplicate actions are guarded | | |

## H6 — Recognition rather than recall

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 6.1 | Score reasons and the scoring method are available without leaving the list | | |
| 6.2 | Imported items are tagged "Semester 2"; overlapping deadlines are visible after import | | |
| 6.3 | Consent state and timestamp are visible to both student and advisor | | |
| 6.4 | Filters, sort and active tab state stay visible while browsing | | |

## H7 — Flexibility and efficiency of use

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 7.1 | Sort modes, global search and filters support different triage styles | | |
| 7.2 | Plan offers two strategies and adjustable capacity/horizon | | |
| 7.3 | Low-bandwidth mode provides a faster path on slow connections | | |
| 7.4 | Keyboard users can complete the core journey without a mouse | | |

## H8 — Aesthetic and minimalist design

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 8.1 | Each card has one clear primary action; secondary actions are subordinate | | |
| 8.2 | Decoration does not compete with deadline information; low-bandwidth removes it | | |
| 8.3 | The chart has a table alternative and an accessible name | | |
| 8.4 | No duplicate information blocks that disagree with each other | | |

## H9 — Help users recognise, diagnose and recover from errors

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 9.1 | Login error states the problem without blaming the user | | |
| 9.2 | Import errors name the row and the reason, and say the good rows were kept | | |
| 9.3 | Plan "unplaced" message explains why and what to change | | |
| 9.4 | Empty states suggest the next action (clear filters, add assignment, refresh index) | | |
| 9.5 | Overdue recovery offers an extension path with a clear "awaiting approval" state | | |

## H10 — Help and documentation

| # | Check | Result | Evidence / notes |
|---|---|---|---|
| 10.1 | The scoring explanation is available inline (details/summary) | | |
| 10.2 | Required import columns are stated before choosing a file | | |
| 10.3 | Privacy/consent explanation says what is shared and for how long | | |
| 10.4 | README explains setup, demo accounts and known limitations | | |

## Issue log (per reviewer)

| ID | Heuristic | Location | Issue | Severity (0–4) | Frequency (1–3) | Evidence |
|---|---|---|---|---|---|---|
| | | | | | | |

## Consolidation (both reviewers)

Meet, merge duplicates, keep disagreements visible, and move the surviving issues to `findings-log.md`. Two independent reviews are required by the handbook; do not copy one reviewer's sheet from the other.