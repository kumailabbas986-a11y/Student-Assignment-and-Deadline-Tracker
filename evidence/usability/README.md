# Usability Evaluation Kit — Student Assignment & Deadline Tracker

Version 1.0 · 30 November 2026 · HCI Project 01 (Adaptive University Learning Portal)

This folder contains everything needed to run the handbook's usability evaluation (Part C.6): consent, eight task scripts, SUS, a two-reviewer heuristic checklist, session notes and a findings/redesign log. The **sessions themselves have not been run yet** — this is the kit, not results. Do not fabricate participant data; fill in `sessions/` and `findings-log.md` only with real sessions.

## 1. Study design

| Item | Decision |
|---|---|
| Method | Moderated, task-based usability test with think-aloud; short post-test interview; SUS |
| Tasks | 8 (6 core + 1 privacy + 1 constraint-card condition), see `task-scripts.md` |
| Participants | Minimum 5, target 6. Peers/classmates who did not build the prototype, from at least two semesters if possible; at least one participant with an access need if available. All are **proxy users** and must be labelled as such in the report. |
| Session length | 35–40 minutes |
| Setting | In person on the participant's or tester's laptop (Chrome/Edge); mobile task at 360 px where relevant |
| Data | Task success (success / partial / fail), time on task, errors, assistance, verbatim comments, severity, SUS score |
| Materials | This kit, printed consent form, task cards (participant-facing wording only), stopwatch, notes sheet, phone camera for optional screen recording |
| Roles | Facilitator (reads scripts, never leads) + observer/note-taker (timing, errors, quotes) |

## 2. Ethics and data protection

- The app contains **synthetic data only**; no real student records, passwords or grades.
- Consent is obtained before any data is collected (`consent-form.md`). Recording is opt-in and separate from participation consent.
- Participants are identified only as **P01…P06** in all notes and the report. Names and signatures stay on the paper consent form, stored separately from notes.
- No unnecessary personal data is collected (no age, no grades, no contact details in the dataset).
- Participants can stop at any time, skip a task, or withdraw their data up to 7 days after the session without giving a reason.
- Notes are stored in `sessions/P0X.md` and included in the submission package only in anonymised form.

## 3. Session runbook (40 minutes)

| Time | Step | Notes |
|---|---|---|
| 0–5 | Welcome, consent, recording opt-in | Read the consent summary; answer questions; sign |
| 5–8 | Background | Course, year, devices, current way of tracking deadlines; no personal data |
| 8–10 | Warm-up | Sign in with the demo student account; explain think-aloud |
| 10–32 | 8 tasks | One at a time; read the scenario verbatim; do not help unless stuck > 2 min (record assistance) |
| 32–36 | SUS | Read each item; participant answers 1–5 |
| 36–40 | Debrief | Most confusing moment, one thing to keep, one to change; thanks |

**Facilitator rules:** never say "click the blue button"; answer "what would you do next?" with "what do you think?"; record help as a data point, not a failure of the participant. Reset app state before each session: DevTools → Application → Clear site data, then reload (this clears only synthetic demo data).

## 4. What is recorded per task

- **Success:** success / partial / failure against the written criterion.
- **Time:** stopwatch from task start to success or timeout.
- **Errors:** wrong route, wrong role, invalid input, misread status, lost state.
- **Assistance:** none / hint / direct help.
- **Comments:** verbatim, anonymised; note tone (confusion, confidence).
- **Severity (Nielsen 0–4):** 0 not a problem · 1 cosmetic · 2 minor · 3 major · 4 catastrophic.

## 5. SUS scoring

Administer the 10-item System Usability Scale (`sus-questionnaire.md`) after all tasks. For each participant: odd items contribute (score − 1), even items contribute (5 − score); sum × 2.5 gives 0–100. Report the mean and range. Interpretation: 68 is the average across systems (Bangor et al., 2009); ≥ 80.3 is in the top decile. Report the raw item scores too — do not invent a score.

## 6. Prioritisation and redesign round

1. Consolidate duplicate observations from tasks, SUS comments and the two heuristic reviews.
2. Score each finding: **severity (0–4) × frequency (1–3)** → priority. Document the evidence (task ID, participant IDs, screenshot/recording reference).
3. Keep the **top 8 findings** in `findings-log.md`; parked items go in a short "not addressed" list with a reason.
4. Make one full redesign round: change → commit → retest the affected tasks with at least 3 participants (reuse earlier participants where possible) → record before/after in the retest table.
5. Report honestly if a fix did not work; that is a finding, not a failure.

## 7. Constraint-card condition (T8)

Run T8 under the **D and E cards recorded by the instructor** (the draw is not in this kit). `task-scripts.md` gives a variant for every card and a support-status table. If the drawn card is a known gap (for example D4 RTL), record it as an honest finding and a Hurdle Log entry rather than a pass.

## 8. File index

| File | Use |
|---|---|
| `consent-form.md` | Print one per participant |
| `task-scripts.md` | Facilitator scripts, success criteria, card variants |
| `sus-questionnaire.md` | SUS items, answer sheet, scoring |
| `heuristic-checklist.md` | Two independent peer reviews (Nielsen's 10) |
| `session-notes-template.md` | Copy to `sessions/P0X.md` per participant |
| `findings-log.md` | Prioritise 8 findings, track changes and retest |
| `sessions/` | Completed anonymised notes and optional recordings (empty until real sessions) |

## 9. Limitations to state in the report

Proxy participants rather than the target population; small sample (5–6); one session per participant with a learning effect; synthetic deadlines may feel less urgent than real ones; single moderator may bias prompts; mobile testing emulated at 360 px rather than on a physical low-end device. Do not generalise beyond these conditions.