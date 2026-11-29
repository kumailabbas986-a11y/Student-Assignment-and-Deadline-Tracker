# Low-Fidelity Wireframes — Adaptive University Learning Portal

Hand-drawn-quality wireframes for the key screens, with annotations for hierarchy, focus order and design intent. They describe the implemented layout; use them in the report and viva to explain structure, not styling.

---

## W1 — Login

```
┌─────────────────────────────────────────────┐
│  ▣ Deadline tracker        [demo accounts]  │
│                                             │
│   Plan your work.                           │
│   Own your deadlines.                       │
│                                             │
│   ┌─────────────────────────────────────┐   │
│   │ Sign in to your workspace           │   │
│   │ Email        [__________________]   │   │
│   │ Password     [__________________] ◉ │   │
│   │ [ Sign in ]                         │   │
│   │ ! Invalid email or password         │   │
│   └─────────────────────────────────────┘   │
│   Mock accounts: Admin · Student · Advisor  │
│   one click fills the form                  │
└─────────────────────────────────────────────┘
```

- Focus: email → password → show password → sign in → demo buttons.
- Errors appear above the button, associated with the fields, not colour-only.
- Demo accounts are explicitly labelled as mock data.

---

## W2 — Dashboard (student)

```
┌───────────┬──────────────────────────────────────────────┐
│ ▣ Student │  Dashboard                    [search] [role]│
│           │  ┌────────────────────────┐  ┌────────────┐  │
│ ▸Dashboard│  │ Today · 30 Nov         │  │   62%      │  │
│  Students │  │ Good morning, Kumail.  │  │ completed  │  │
│  Assign.  │  │ [Add a new assignment] │  └────────────┘  │
│  Submiss. │  └────────────────────────┘                  │
│  Calendar │  ┌──────┐┌──────┐┌──────┐┌──────┐            │
│  Plan     │  │Subj 7││Due 8 ││Late 3││Done22│            │
│  Resource │  └──────┘└──────┘└──────┘└──────┘            │
│           │  ┌─────────────────┐  ┌───────────────────┐  │
│  [progress]│  │ Next deadline   │  │ Workload (chart)  │  │
│  [profile] │  │ HCI prototype   │  │ ▁▃▅▂▇▁▃  + table  │  │
│           │  │ 2 days · Submit │  └───────────────────┘  │
│           │  └─────────────────┘  ┌───────────────────┐  │
│           │  ┌─────────────────┐  │ Advisor sharing On│  │
│           │  │ Tune priorities │  │ toggle + timestamp│  │
│           │  └─────────────────┘  └───────────────────┘  │
└───────────┴──────────────────────────────────────────────┘
```

- First content is "what is due next", not decoration.
- Stats use icon + label + number; overdue is labelled, not just red.
- Chart has a caption and a table alternative (`weekly-table`).

---

## W3 — Assignments + priority tuning

```
┌────────────────────────────────────────────────────────────┐
│ Assignments        [All][Pending][In progress][Done]  [＋] │
│ Sort: [Recommended ▾]                                      │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ [HCI] Mobile App UI Implementation      [score 92 ×]   │ │
│ │ Due 28 Nov · Overdue · High priority                   │ │
│ │ [Request extension]              [Submit work]         │ │
│ ├────────────────────────────────────────────────────────┤ │
│ │ [MATH] Integration Assignment           [score 81 ×]   │ │
│ │ Due 30 Nov · Pending · High priority                   │ │
│ └────────────────────────────────────────────────────────┘ │
│ Tune your priority score                  [Reset weights]  │
│ Deadline pressure ●────────── 50                          │
│ Stakes            ────●─────── 30                          │
│ Weekly workload   ──●──────── 20                           │
│ Top priorities right now: 1 … 2 … 3 …                      │
└────────────────────────────────────────────────────────────┘
```

- Score chip carries the reason in `title`/`aria-label`; dismiss × hides it (restorable).
- Tuning panel sits with the list it affects (recognition over recall).
- Reset is disabled at defaults; changes persist.

---

## W4 — Study plan

```
┌────────────────────────────────────────────────────────────┐
│ Study plan                    [Rebuild plan]               │
│ Plan ahead [14 days ▾] Tasks/day [2 ▾] Strategy [Latest ▾] │
│ "Planned 9 of 11 tasks · 2 unplaced"                       │
│ ┌─────────┬─────────┬─────────┬─────────┐                  │
│ │ Mon 1   │ Tue 2   │ Wed 3   │ Thu 4   │                  │
│ │ □ HCI   │ □ Calc  │ □ Proof │ □ Essay │                  │
│ │ □ Graph │         │ □ API   │         │                  │
│ └─────────┴─────────┴─────────┴─────────┘                  │
│ ! 2 tasks could not fit before their deadline: …          │
└────────────────────────────────────────────────────────────┘
```

- Capacity is visible before rebuilding; status line announces the result.
- Overdue work fills the first free block; no task is placed after its due date.
- Unplaced tasks are surfaced, never silently dropped.

---

## W5 — Advisor view (consent-gated)

```
┌────────────────────────────────────────────────────────────┐
│ Students                                                   │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ (MK) Muhammad Kumail Abbas   · Student   [Shared]      │ │
│ │ Consent granted 28 Nov 2025 · revocable any time       │ │
│ │ 8 open · 3 overdue · next: HCI prototype (2 Dec)       │ │
│ ├────────────────────────────────────────────────────────┤ │
│ │ (AS) Ayesha Siddiqui         · Student   [Not shared]  │ │
│ │ No details are shown without consent.                  │ │
│ └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

- No consent → the row exists, but no workload detail.
- Consent timestamp and revocation note are always visible.
- Wording is neutral; no "at risk" scores presented as grades.

---

## W6 — Admin import (Week 12 change request)

```
┌────────────────────────────────────────────────────────────┐
│ Merge Semester 2 deadlines            [Undo last import]   │
│ Import a second-semester CSV. Malformed rows are skipped,  │
│ existing plans are kept, overlaps are flagged.             │
│ [Merge sample Semester 2 file]  [Choose a CSV file]        │
│ Required: title, subjectCode, dueDate, priority, status    │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 6 imported · 2 skipped · 2 overlaps flagged            │ │
│ │ Rows skipped (2)                                       │ │
│ │  Row 4 · Bad date  → dueDate must be YYYY-MM-DD        │ │
│ │  Row 7 · No title  → title is required                 │ │
│ │ Overlaps kept (2)                                      │ │
│ │  "Integration worksheet" overlaps "Integration …"      │ │
│ └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

- Failure is specific (row number + reason) and recoverable (fix file or undo).
- The panel is admin-only and labelled as the Week 12 change request.

---

## W7 — Mobile (360 px) and 200% zoom

```
┌──────────────────┐        ┌──────────────────┐
│ ☰  Dashboard  ◐  │        │ Same content     │
│ ┌──────────────┐ │        │ reflowed to one  │
│ │ Next deadline│ │        │ column at 200%   │
│ │ HCI prototype│ │        │ zoom, no         │
│ │ 2 days       │ │        │ horizontal       │
│ └──────────────┘ │        │ scrolling        │
│ ┌──────────────┐ │        └──────────────────┘
│ │ Workload     │ │        Touch targets ≥ 44 px
│ │ table alt.   │ │        Sidebar becomes overlay
│ └──────────────┘ │
│ [overlay nav]    │
└──────────────────┘
```

Annotations: single column, sticky topbar, overlay nav with Escape to close, no colour-only status, table alternative remains reachable.