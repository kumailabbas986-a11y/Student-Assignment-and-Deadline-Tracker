# Information Architecture — Adaptive University Learning Portal

## 1. Routes and role visibility

| Route | Screen | Admin | Student | Advisor | Primary content |
|---|---|---|---|---|---|
| `#login` (pre-app) | Sign-in | ✓ | ✓ | ✓ | Email/password, demo accounts, error message |
| `#overview` | Dashboard | ✓ | ✓ | ✓ (student summary only) | Next deadline, stats, subjects, workload chart, consent card |
| `#assignments` | Assignments | ✓ (+ import panel) | ✓ | — | Filters, sort, ranked list, tuning panel, import (admin) |
| `#subject/<id>` | Subject detail | ✓ | ✓ | — | Subject workload and assignment list |
| `#submissions` | Submissions | ✓ | ✓ | — | Submitted work with notes and review dates |
| `#calendar` | Calendar | ✓ | ✓ | — | Month grid, today highlight, deadline markers, day list |
| `#plan` | Study plan | — | ✓ | — | Horizon/capacity/strategy, day columns, unplaced tasks |
| `#resources` | Resources | ✓ | ✓ | — | Search, subject/type filters, synthetic resource cards |
| `#advisor` | Students | — | — | ✓ | Consent status, shared-student summaries |

Hidden panels follow role: `.user-only` (plan, consent, student actions), `.admin-only` (add/edit/delete, import), `.advisor-only` (students nav). The advisor nav hides assignments, submissions, calendar, resources and study plan.

```
App shell
├─ Sidebar: Dashboard · [Students] · Assignments · Submissions · Calendar · [Study plan] · Resources
│            + semester progress + profile
├─ Topbar: search · role badge/logout · low-bandwidth · theme · notifications
└─ Main: route views (one visible at a time) + dashboard aside
Dialogs: assignment form (admin) · submission form (student) · toast/undo
```

## 2. Assignment state model

```
pending ──start──▶ in-progress ──submit──▶ submitted ──review──▶ completed
   │                    │
   └──────submit────────┘
Derived: overdue  = dueDate < today AND status not in {submitted, completed}
         extension-requested = extensionRequestedAt set (admin approve clears it)
         actionable = pending or in-progress (ranking, next deadline, plan)
Imported: semester = "Semester 2", importedAt set, tagged in UI
```

Rules: completed items score 0 and are excluded from ranking and planning; overdue items get maximum urgency and are placed on the first plan day; nothing is planned after its due date.

## 3. Persistence schema (localStorage)

| Key | Contents | Owner | Notes |
|---|---|---|---|
| `deadline-tracker-assignments-v3` | Assignment array (138 seeded records + user edits + imports) | all roles | Versioned key; invalid JSON falls back to seed |
| `deadline-tracker-session-v1` | Current demo user id | all | Cleared by Log out |
| `deadline-tracker-theme-v1` | `light` / `dark` | all | Persisted across reloads |
| `deadline-tracker-consent-v1` | `{ [studentId]: { granted, updatedAt } }` | student / advisor | Revocable; timestamp shown |
| `deadline-tracker-weights-v1` | `{ urgency, importance, workload }` | student | Normalised/clamped; Reset restores 50/30/20 |
| `deadline-tracker-plan-v1` | `{ horizon, capacity, mode }` | student | Invalid values normalised |
| `deadline-tracker-dismissed-v1` | Array of assignment ids | student | Restore shows hidden scores |
| `deadline-tracker-import-backup-v1` | Snapshot before last import | admin | Powers Undo last import |
| `deadline-tracker-low-bandwidth-v1` | boolean | all | Persisted UI mode |

Full field dictionary: `data/README.md`.

## 4. States inventory (empty / loading / success / failure / recovery)

| Area | Empty | Loading | Success | Failure | Recovery |
|---|---|---|---|---|---|
| Assignments list | "No assignments" + filter hint | — (local data) | Ranked cards | — | Clear filters |
| Filters/search | No matches message | — | Filtered list | — | Reset search/filters |
| Study plan | "Nothing to plan" | Delayed render (spinner/placeholder state) | Day columns | Task cannot fit → unplaced list | Change capacity/horizon, rebuild |
| Resources | "No resources found" + hint | Delayed render | Result grid | — | Clear query/type/subject |
| Login | Demo accounts panel | Submit button state | App shell | Invalid credentials message | Correct input |
| Assignment form | — | — | Toast + row added | Field-level validation | Fix field, resubmit |
| Submission dialog | — | — | Toast + Submissions entry | Missing note prevented by validation | Add note, retry |
| CSV merge | Import hint | Import status line | Report: imported / skipped / overlaps | Row errors with reasons | Fix file, re-import, or Undo |
| Advisor view | "No shared students" | — | Shared summaries | Consent off → details withheld | Student grants consent |
| Delete | — | — | Toast with Undo | — | Undo restores item |

## 5. Simulated artefacts (labelled on screen)

- Mock accounts panel (admin / student / advisor demo credentials).
- Semester 2 CSV merge (sample file; the merge is simulated, not a live SIS integration).
- Resource previews (synthetic library; "simulated preview" copy).
- Progress percentages (student-reported completion, not verified grades).

## 6. Responsive behaviour

- Desktop 1280 px: persistent sidebar, two-column dashboard, three-column subject grid.
- Mobile 360 px: sidebar collapses to overlay via menu button; lists stack; plan columns scroll vertically; touch targets ≥ 44 px.
- 200% zoom: no horizontal scrolling; content reflows; dialogs sized to viewport.