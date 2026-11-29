# Scenarios — Adaptive University Learning Portal

Six scenarios required by the handbook. Each scenario names a persona, a goal, the path through the prototype, the success condition, the requirements it exercises, and the usability task that evaluates it (see `evidence/usability/task-scripts.md`).

Core journey: **S2 → S3 → S5** (triage → plan → recover). Secondary journeys: **S1, S4, S6**.

---

## S1 — Find the next deadline before class (P1, access need)

Ayesha opens the app at 200% zoom on her laptop five minutes before a lecture. She needs to know what is due next and open it, using only the keyboard.

1. Signs in as the student account.
2. Lands on the Dashboard; the Next deadline card shows the HCI prototype presentation and days remaining as text.
3. Tabs to the card action, opens the assignment, and reads the submit button and due date.
4. Optionally checks the Calendar for the same deadline.

**Success:** names the next deadline and its date within 2 minutes, with no horizontal scrolling and no lost focus.
**Exercises:** FR-02, FR-10, ACC-02, ACC-03, ACC-05.
**Task:** T1.

---

## S2 — Re-rank work to match my own judgement (P2, extreme user)

Hamza disagrees with the default ordering: he wants deadline pressure to dominate this week.

1. Opens Assignments; reads the score chip and its reason on a card.
2. Raises "Deadline pressure" to 80 and lowers "Weekly workload" to 10 in the tuning panel.
3. Confirms the top-priority list reorders and the explanation still shows.
4. Reloads the page to check the weights persisted.
5. Uses Reset weights and confirms the default order returns.

**Success:** explains why the order changed, shows persistence after reload, and restores defaults.
**Exercises:** FR-03, FR-04, NFR-01.
**Task:** T5.

---

## S3 — Turn deadlines into a realistic week (P2)

Hamza has two free study blocks per day and a 14-day horizon. He wants a plan that never schedules work after its deadline.

1. Opens Study plan; keeps 14 days, sets 2 tasks/day, keeps "Just in time".
2. Rebuilds the plan; checks overdue work appears first and each block is on or before its due date.
3. Switches to "Start early" and rebuilds; observes how placement changes.
4. Sets capacity to 1 and confirms tasks that no longer fit are reported as unplaced, not silently dropped.

**Success:** explains the difference between the two strategies, finds no task after its deadline, and finds unplaced tasks listed.
**Exercises:** FR-05, FR-03, ACC-02.
**Task:** T3.

---

## S4 — Share progress with an advisor, then change my mind (P1/P3, conflict hurdle)

Ayesha is falling behind in Mobile App Development and wants help, but only while she chooses.

1. As the student, opens the Dashboard consent card; sharing is Off by default.
2. Grants consent and notes the timestamp shown.
3. Signs in as the advisor: the student now appears as "Shared" with a summary; no consent, no details.
4. Signs back in as the student and revokes consent.
5. As the advisor again, the student shows "Not shared" and the details are gone.

**Success:** explains what the advisor can and cannot see at each step, and confirms revocation is immediate.
**Exercises:** FR-12, ETH-01.
**Task:** T6.

---

## S5 — Recover after a missed deadline (P1/P2)

An overdue Calculus assignment is flagged. The student needs a legitimate path forward without shame or dead ends.

1. Finds the overdue item on the Dashboard/Assignments (text label "Overdue", not colour only).
2. Opens it and chooses "Request extension".
3. Sees the "awaiting approval" state and a confirmation toast.
4. As the admin, approves the extension; the overdue pressure is acknowledged.
5. As the student, rebuilds the study plan and finds the task rescheduled before its new due date.

**Success:** completes the request in under 3 minutes and can explain the state after approval.
**Exercises:** FR-06, FR-08, FR-05, ETH-01.
**Task:** T4.

---

## S6 — Merge Semester 2 deadlines without losing anything (P4)

The coordinator receives a second-semester CSV that contains valid rows, a malformed row, a duplicate and an overlapping schedule.

1. Signs in as admin and opens Assignments → Merge Semester 2 deadlines.
2. Runs the sample file (or uploads the course CSV).
3. Reads the report: N imported, rows skipped with row number and problems, overlaps flagged and kept.
4. Confirms existing plans are unchanged and imported items are tagged "Semester 2".
5. Uses Undo last import and confirms the previous state returns.

**Success:** states exactly what was imported, skipped and flagged, and undoes the merge without data loss.
**Exercises:** FR-13, FR-18, NFR-01.
**Task:** T7.

---

## Coverage check

| Requirement area | Scenarios |
|---|---|
| Deadline discovery and calendar | S1 |
| Explainable ranking and tuning | S2 |
| Planning engine | S3, S5 |
| Privacy / advisor consent | S4 |
| Missed-deadline recovery | S5 |
| Data import robustness | S6 |
| Accessibility (zoom, keyboard, text status) | S1, S3, S5 |
| Low-bandwidth / slow network | T8 (constraint card condition) |