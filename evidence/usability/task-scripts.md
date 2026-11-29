# Task Scripts — Usability Evaluation

Read the **Scenario** verbatim. Do not name buttons or routes. Start each participant from a clean app state (DevTools → Application → Clear site data → reload) and from the student dashboard, signed in as the student account, unless the task says otherwise. Time limits exist to create realistic pressure, not to fail participants.

Accounts: student `user` / `User@123` · advisor `advisor` / `Advisor@123` · admin `admin` / `Admin@123`.

Order: T1 → T2 → T5 → T3 → T4 → T6 → T7 (admin) → T8 (constraint card).

---

## T1 — Find the next deadline (2 min)

- **Maps to:** S1 · FR-02, FR-10 · P1
- **Scenario:** "You have five minutes before your next class and want to know which assignment is due next and exactly when. Using the app, find it and tell me."
- **Start:** Student dashboard.
- **Success:** names the assignment shown in the Next deadline card and its due date within 2 minutes, without opening every subject.
- **Observe:** first click/keystroke; whether the card is found before the subject grid; misreading of days remaining; calendar detour.
- **Follow-up:** "How did you know that was the next one?"

## T2 — Submit an assignment (4 min)

- **Maps to:** S1 · FR-06, FR-07 · P1
- **Scenario:** "Choose any assignment that is still pending or in progress and submit it with a short note, as if you had finished the work. Then confirm to me that it went through."
- **Start:** Student dashboard.
- **Success:** opens a pending/in-progress assignment, submits with a note, sees confirmation, and the item appears on Submissions with the note.
- **Observe:** status misread ("submitted" vs "completed"); fear of irreversible action; whether the toast is noticed; abandonment at the dialog.
- **Follow-up:** "What would you expect to happen if you submitted by mistake?"

## T5 — Tune and reset priorities (5 min)

- **Maps to:** S2 · FR-03, FR-04, FR-09 · P2
- **Scenario:** "You disagree with the recommended order. You care most about deadlines this week and least about how busy the week is. Change the ranking to match your view, then check that it survived a page reload. Finally, restore the defaults. Also hide one recommendation and bring it back."
- **Start:** Assignments view.
- **Success:** uses the tuning panel, can explain why the order changed, shows persistence after reload, resets, and restores a hidden recommendation.
- **Observe:** whether the score reason is read; slider keyboard use; reset discoverability; hidden-score restoration found.
- **Follow-up:** "Which score looks 'right' to you, and why?"

## T3 — Build a study plan (5 min)

- **Maps to:** S3 · FR-05 · P2
- **Scenario:** "Plan the next two weeks with at most two study blocks per day, leaving each task as late as safely possible. Then try to plan with only one block per day and see what the app does with work that no longer fits."
- **Start:** Study plan.
- **Success:** sets 14 days / 2 per day / just-in-time, rebuilds, verifies no task after its due date, then sets 1 per day and finds the unplaced-task message.
- **Observe:** understanding of capacity and strategy; whether the status/unplaced message is read; mistaking plan blocks for submissions; expectation of drag-and-drop.
- **Follow-up:** "What does 'just in time' mean to you here?"

## T4 — Recover from a missed deadline (5 min)

- **Maps to:** S5 · FR-06, FR-08 · P1/P2
- **Scenario:** "One of your assignments is past its due date. Find it, ask for an extension, and tell me what state it is in now."
- **Start:** Student dashboard (overdue items exist in the seeded data).
- **Success:** finds an overdue item, requests an extension, and correctly reports that it is awaiting approval; optionally the admin approves and the plan is rebuilt.
- **Observe:** shame/confusion around overdue; whether the extension path is found; expectation of instant approval; whether "awaiting approval" is understood.
- **Follow-up:** "Is there anything on that screen that made you feel judged?"

## T6 — Share with an advisor, then revoke (6 min)

- **Maps to:** S4 · FR-12 · P3 + student
- **Scenario:** "You want your advisor to see that you need help this fortnight, but only for now. Turn sharing on, then sign in as the advisor to check what they can see. Then sign back in as the student and revoke access, and check the advisor view again. Explain what the advisor could see at each step."
- **Start:** Student dashboard, consent card.
- **Success:** grants consent, advisor shows a shared summary, revokes, and advisor immediately shows not shared; participant states that no details are visible without consent.
- **Observe:** toggle discoverability; timestamp noticed; confusion between roles; privacy expectations; whether revocation feels effective.
- **Follow-up:** "What would you want the advisor to see, and what not?"

## T7 — Merge Semester 2 deadlines (5 min)

- **Maps to:** S6 · FR-13, FR-14 · P4
- **Scenario:** "You are the course coordinator. Merge the sample Semester 2 deadline file, tell me exactly what was imported, skipped and flagged, and then undo the merge so the previous state comes back."
- **Start:** Admin account → Assignments.
- **Success:** runs the sample merge, reads the report correctly (counts + at least one skipped row with reason + overlap note), finds imported items tagged "Semester 2", undoes, and confirms restoration.
- **Observe:** whether the report is read or skipped; understanding of "kept, not overwritten"; undo discoverability; trust after an error report.
- **Follow-up:** "Would you trust this with a real semester file? Why?"

## T8 — Constraint-card condition (5–6 min)

Run this task under the **D and E cards recorded by your instructor in Week 10**. Do not choose cards afterwards. The core script is T3 (or the task named by the card) under the condition, with the evidence listed.

| Card | How to run it | Prototype support |
|---|---|---|
| D1 Keyboard only | Do T3 with no mouse/trackpad. Check visible focus, order, traps; record a short screen recording. | Supported (audited) |
| D2 Colour-blind day | DevTools → Rendering → Emulate vision deficiency → Protanopia, then Deuteranopia; do T1/T2. Check no meaning is lost. | Supported: status text labels |
| D3 One thumb | 360 px viewport; do T2 one-handed; check targets ≥ 44 px and reachability. | Supported |
| D4 Urdu / RTL switch | Ask for a language toggle and right-to-left layout; attempt the core task. | **Gap** — no RTL mode; record as finding |
| D5 Panic mode | T1 framed as urgent; target ≤ 3 actions and ≤ 60 s. | Partial — next-deadline card is one screen, but no dedicated panic mode |
| D6 Low-vision 200% | 200% zoom (and 400% reflow if feasible); do T2; check horizontal scrolling and contrast. | Supported |
| E1 Bad network | DevTools → Network → Slow 3G, low-bandwidth mode on; do T2; check loading, retry, and offline behaviour. | Partial — loading/status feedback exists; no offline queue |
| E2 Messy data | Do T7 with `fixtures/messy-semester2.csv` (≥ 10% malformed); check precise reporting and that good rows survive. | Supported |
| E3 Two users, one record | Open two tabs, edit the same assignment in both; check conflict detection. | **Gap** — last write wins; record as finding |
| E4 Time travel | Delete an assignment and undo; import and undo; look for history/audit. | Partial — undo for delete/import; no full history |
| E5 Scale up | Load/duplicate toward 1,000 records and time search/filter. | **Gap** — seeded 138 records; record as finding |
| E6 Hostile input | Admin form: `<script>alert(1)</script>`, 5,000-character title, emoji-only title, empty fields. | Supported — validation + escaping; verify each |

**Success (all cards):** the core task completes under the condition, and the participant can explain what changed. **If the card is a known gap:** stop after a fair attempt, record the failure honestly, and log it as a finding + Hurdle Log entry.

---

## Session reset between tasks

- Extension requested in T4 or consent changed in T6? Clear site data before the next participant; for T6, revoke consent before ending the session (the participant does this as part of the task).
- Do not reuse a participant's changed weights for the next participant.

## Do not

- Do not point at controls, name routes, or explain the scoring formula before T5.
- Do not defend the design when criticised; write it down and say "thank you, that's useful".
- Do not record real names, emails or grades in the notes.