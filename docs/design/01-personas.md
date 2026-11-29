# Personas — Adaptive University Learning Portal

All personas are fictional composites created for HCI Project 01. They use no real student, advisor or staff data. They are derived from the project brief's target users (students, instructors, advisors, accessibility reviewers) and must be read with the scenarios in `02-scenarios.md` and the requirements in `04-requirements.md`.

Persona set required by the handbook: four personas, including **one with an access need** (P1) and **one extreme user** (P2).

---

## P1 — Ayesha Siddiqui (student, access need)

| | |
|---|---|
| Age / year | 20, 4th semester, BS Computer Science |
| Access need | Moderate low vision. Uses 200% browser zoom on a 13" laptop and high-contrast mode; uses a screen reader for long lists when tired. |
| Devices | Windows laptop (Chrome), Android phone |
| Context | Commutes 50 minutes each way; studies on the bus and in the library. |
| Goals | Know the next deadline at a glance, open it without hunting, submit without losing work. |
| Frustrations | Small grey text, status shown only by colour, layouts that clip at 200% zoom, focus that disappears after dialogs. |
| Quote | "I don't need it pretty. I need to see what's due and get to it." |

**Design implications**
- Text and controls meet 4.5:1 / 3:1 contrast in both themes (ACC-01).
- Status is written as text (Pending / In progress / Submitted / Completed / Overdue), never colour alone (ACC-04).
- Usable at 200% zoom and 360 px width with no horizontal scrolling; touch targets ≥ 44 px (ACC-05).
- Keyboard order, visible focus, dialog focus trap and return (ACC-02); one h1 and landmark structure per view (ACC-03).
- Next deadline is the first content block on the dashboard with days remaining as text (FR-02).
- Weekly workload chart must have a text/table alternative (ACC-07, CG-01).
- Screen-reader labelling of icon-only controls (theme, bandwidth, dismiss, row actions) (ACC-03).

---

## P2 — Hamza Raza (student, extreme user)

| | |
|---|---|
| Age / year | 22, 6th semester, BS Software Engineering |
| Profile | Three society roles, freelance work, 40+ open tasks across 7 courses. Power user: keyboard shortcuts, browser zoom at 90%, opens the app several times a day. |
| Devices | Old laptop on hostel Wi-Fi (throttled, frequent dropouts), mid-range Android |
| Goals | Triage in under a minute, re-rank work to match his own judgement, build a realistic weekly plan, avoid re-downloading heavy visuals. |
| Frustrations | Rigid "smart" ordering he cannot inspect or change; plans that schedule tasks after their deadline; pages that break on slow connections. |
| Quote | "Show me the score, let me change the weights, and don't schedule me after the deadline." |

**Design implications**
- Priority score visible with a short reason on each ranked card (FR-03).
- Tunable weights (deadline pressure / stakes / workload), reset, persisted across sessions (FR-04).
- Plan builder with horizon, daily capacity, and just-in-time vs start-early strategies; never places a task after its due date and reports unplaced tasks (FR-05).
- Dismiss a recommendation and restore hidden ones (FR-09).
- Low-bandwidth mode that removes decoration/animations and persists (FR-16, ACC-06).
- Works on 100+ records with search and filters (NFR-02, NFR-04).
- Predictable keyboard path through filters and lists (ACC-02).

---

## P3 — Dr. Ayesha Khan (advisor)

| | |
|---|---|
| Age / role | 38, academic advisor for 6 tutees, teaches HCI-501 |
| Context | Sees students once a fortnight; wants early warning about students who are falling behind without turning advising into surveillance. |
| Goals | Know which consenting students are struggling, see a summary (not raw scores), and act before the deadline passes. |
| Frustrations | Dashboards that expose student data by default; numbers presented as verified grades; no record of when consent was given. |
| Quote | "If a student shares with me, I need context, not a surveillance feed." |

**Design implications**
- Nothing appears in the advisor view without explicit, timestamped, revocable consent (FR-12, ETH-01).
- Student consent card states what is shared and when, with an off-by-default badge (FR-12).
- Advisor view shows consent status per student and suppresses details when consent is off (FR-12).
- Language avoids shaming; completion is labelled as student-reported/estimated, not a grade (ETH-01).
- Revocation takes effect immediately in the advisor view (FR-12).

---

## P4 — Mr. Ali Hassan (course administrator)

| | |
|---|---|
| Age / role | 34, course coordinator for 7 courses; publishes assignments and merges semester spreadsheets |
| Context | Receives deadline CSVs from instructors every semester; files vary in quality (missing columns, bad dates, duplicates, overlapping schedules). |
| Goals | Publish assignments quickly, merge Semester 2 without damaging existing plans, and see exactly what was skipped and why. |
| Frustrations | Imports that fail silently or wipe existing data; duplicate deadlines; no way to undo a bad merge. |
| Quote | "Tell me which rows failed, keep the good ones, and let me undo it." |

**Design implications**
- Admin-only import panel with required-column hint and sample file (FR-13).
- Per-row error report, duplicate skipping, overlapping deadlines flagged but kept, existing plans never overwritten (FR-13).
- Undo of the last import restores the previous state (FR-13).
- Assignment create/edit/delete with inline validation and confirmation (FR-14).
- Admin sees management controls; students never see the import panel (FR-01).
- Import is labelled as a simulation of the Semester 2 merge (FR-18, ETH-01).

---

## Persona → role → primary artefacts

| Persona | App role | Primary screens | Scenarios | Tasks |
|---|---|---|---|---|
| P1 Ayesha | user (student) | Dashboard, Assignments, Subject, Submissions | S1 | T1, T2 |
| P2 Hamza | user (student) | Dashboard, Assignments, Plan, Resources | S2, S3 | T3, T5 |
| P3 Dr. Khan | advisor | Students | S4 | T6 |
| P4 Mr. Hassan | admin | Assignments, Import, Subject | S6 | T7 |
| P1 + P2 | user | Calendar, Plan | S5 | T4, T8 |