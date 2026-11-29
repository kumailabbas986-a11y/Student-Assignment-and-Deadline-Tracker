# Journey Maps — Adaptive University Learning Portal

Three journeys: one end-to-end core journey (student, required) and two secondary journeys (advisor consent; admin semester merge). Pain points are matched to the design response already in the prototype, and to requirements in `04-requirements.md`.

```
J1 core (student)
Sign in ──▶ Dashboard: next deadline
             │
             ▼
        Assignments: read score, tune weights
             │
             ▼
        Study plan: horizon / capacity / strategy
             │
             ▼
        Subject: open task ──▶ Submit work ──▶ Submissions confirms
             │
             └── overdue ──▶ Request extension ──▶ admin approves ──▶ rebuild plan
```

---

## J1 — Core journey: "What do I do next, and when?" (P1/P2)

| Stage | Actions | Touchpoints | Thoughts | Pain points | Design response | Requirements |
|---|---|---|---|---|---|---|
| 1. Arrive | Sign in with demo account | Login | "I hope this is quick." | Role confusion; demo credentials unclear | One-click demo account buttons; role badge in topbar; role-specific nav | FR-01 |
| 2. Orient | Scan dashboard | Welcome card, stats, Next deadline | "What's due first?" | Dense dashboards; colour-only urgency | Next deadline card first, days remaining as text; stats use labels + icons | FR-02, ACC-04 |
| 3. Triage | Open Assignments; read score and reason; adjust weights | Score chip, tuning panel | "Why is this first? I disagree." | Opaque ranking; no control | Score + reason on card; three sliders, reset, top list; weights persist | FR-03, FR-04 |
| 4. Plan | Set horizon/capacity/strategy; rebuild | Study plan | "Will it put something after the due date?" | Plans that overload or schedule late | Capacity cap, never-after-deadline rule, unplaced list, overdue first | FR-05 |
| 5. Act | Open subject; submit or mark in progress | Subject page, submit dialog | "Don't lose my work." | Ambiguous status; accidental submit | Explicit status labels; confirmation dialog; toast + undo where destructive | FR-06, FR-07 |
| 6. Confirm | Check Submissions | Submissions | "Did it go through?" | Silent success | Submitted list with note preview and reviewed date | FR-07 |
| 7. Recover (branch) | Overdue item → request extension → admin approves | Assignment card, extension note | "I'm late. Am I stuck?" | Shame, dead ends | Neutral wording, extension path, status note, plan rebuild | FR-08, ETH-01 |

**Moments of truth:** the Next deadline card (does it answer "what now?"), the score reason (is the recommendation trustworthy?), and the plan constraint (does it respect deadlines?).

**Failure branches and responses**
- Slow/dropped network → low-bandwidth mode removes decoration and animations; submit errors are reported and retryable (FR-16, FR-18).
- Empty filters/search → empty state with a recovery hint (FR-18).
- Wrong role signs in → role-specific nav and hidden panels; no cross-role data exposure (FR-01, FR-12).
- Plan cannot fit all tasks → unplaced tasks listed, not silently dropped (FR-05).

---

## J2 — Secondary journey: advisor sharing and revoking (P1 → P3)

| Stage | Actor | Actions | Thoughts | Pain points | Design response | Requirements |
|---|---|---|---|---|---|---|
| 1. Decide | Student | Opens consent card; sees Off by default | "Who can see my work?" | Consent buried or pre-ticked | Consent card on dashboard, badge Off, plain-language caption | FR-12, ETH-01 |
| 2. Grant | Student | Toggles sharing on | "I need help this fortnight." | No record of when consent was given | Timestamp shown; revocable at any time | FR-12 |
| 3. Review | Advisor | Signs in → Students | "Who needs a conversation?" | Surveillance feel; raw grades | Consent status per student; summary only when shared | FR-12, ETH-01 |
| 4. Revoke | Student | Toggles off | "I'm back on track." | Revocation that lags | Advisor view updates immediately to "Not shared" | FR-12 |

**Moment of truth:** the advisor view must show *nothing* for non-consenting students. This is the Conflict Hurdle decision, recorded in the Hurdle Log and design-decision log.

---

## J3 — Secondary journey: Semester 2 CSV merge (P4)

| Stage | Actions | Thoughts | Pain points | Design response | Requirements |
|---|---|---|---|---|---|
| 1. Start | Admin → Assignments → Merge Semester 2 deadlines | "One bad row shouldn't kill the import." | All-or-nothing imports | Required-column hint; sample file; admin-only panel | FR-13 |
| 2. Import | Choose file / run sample | "What exactly changed?" | Silent skipping | Report: imported / skipped with row + reason / overlaps flagged | FR-13 |
| 3. Inspect | Read report; check imported items tagged "Semester 2" | "Are my plans safe?" | Overwrites | Existing plans never overwritten; duplicates skipped | FR-13, NFR-01 |
| 4. Recover | Undo last import | "Let me take that back." | No rollback | One-click undo restores prior state | FR-13 |
| 5. Verify | Assignments list + calendar | "Both schedules are visible." | Overlaps hidden | Overlapping deadlines kept and flagged | FR-10, FR-13 |

**Moment of truth:** the import report must be specific enough to fix the source file and safe enough that a bad file cannot destroy existing plans.