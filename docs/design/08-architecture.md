# System Architecture — Student Assignment & Deadline Tracker

Required by handbook C.4: modules, data flow, storage, and what is simulated.

![Architecture diagram](assets/architecture.svg)

ASCII fallback:

```
┌──────────────────────────────────────────────────────────┐
│ Browser UI — index.html + style.css                       │
│ sign-in · dashboard · assignments · study plan ·          │
│ resources · advisor · calendar · dialogs                  │
└───────────────────────────┬──────────────────────────────┘
                            │ DOM events / hash routes
                            ▼
┌──────────────────────────────────────────────────────────┐     ┌─────────────────────────┐
│ script.js — application layer                             │◀────│ mock-data.js — seed     │
│ router · state · render · events · toasts · undo          │ boot│ 3 users · 7 subjects    │
│ localStorage read/write · consent · weights · plan        │     │ 138 assignments         │
└───────────┬───────────────────────────────┬──────────────┘     │ 63 resources (LCG)      │
            │ calls                          │ persist           └─────────────────────────┘
            ▼                                ▼
┌───────────────────────────┐     ┌──────────────────────────┐
│ engine.js — pure logic     │     │ localStorage             │
│ scoreAssignment            │     │ 9 namespaced keys        │
│ computePlan                │     │ assignments v3 · session │
│ parseCSV                   │     │ consent · weights · plan │
└───────────▲───────────────┘     │ import backup · dismissed│
            │ requires()          │ theme · low-bandwidth    │
┌───────────┴───────────────┐     └──────────────────────────┘
│ tests/engine.test.js       │
│ 24 node:test cases · npm    │
└───────────────────────────┘
```

## 1. Modules

| Module | Responsibility | Depends on | Tested by |
|---|---|---|---|
| `index.html` | App shell, all screens, dialogs, SVG icon sprite, skip link and landmarks | `style.css`, scripts | Manual + axe |
| `style.css` | Theme tokens (light/dark), layout, components, responsive rules, reduced motion | — | Contrast audit, responsive pass |
| `mock-data.js` | Synthetic users, subjects, resources; seeded assignment generator (LCG) | — | Data dictionary; deterministic seeds |
| `engine.js` | Pure rules: `scoreAssignment`, `computePlan`, `parseCSV`, normalisers | — | `tests/engine.test.js` |
| `script.js` | State, hash router, renderers, event handling, persistence, toasts/undo, consent, import UI | engine, mock data, DOM, localStorage | Manual task passes (T1–T8) |
| `tests/engine.test.js` | Automated tests for scoring, planning, CSV parsing | `engine.js` | `npm test` |
| `data/README.md` | Data dictionary, counts, generation seeds | — | — |

`engine.js` is dual-target: it attaches `window.TrackerEngine` in the browser and `module.exports` in Node. There is no build step, bundler, framework or backend.

## 2. Data flow

1. **Boot:** `mock-data.js` creates users, subjects and 138 assignments (12 curated + 7 subjects × 18 seeded) plus 63 resources. `script.js` loads saved assignments from `localStorage`; if absent or invalid, it clones the seed.
2. **Sign-in:** the demo user is validated against `MOCK_USERS`; the session id is stored and a role class (`role-admin` / `role-user` / `role-advisor`) controls navigation and visible panels.
3. **Render:** the hash route (`#overview`, `#assignments`, `#subject/<id>`, `#submissions`, `#calendar`, `#plan`, `#resources`, `#advisor`) selects a view. Renderers read in-memory state, call the engine for scores/plans, and rebuild only the affected regions.
4. **Interact:** admin CRUD, submissions, extensions, weight tuning, plan settings, consent and import all mutate in-memory state, then persist and re-render. Toasts offer undo where destructive.
5. **Engine calls:** ranking uses `scoreAssignment` per open assignment; the plan uses `computePlan` with normalised settings; import uses `parseCSV` with the subject list and existing assignments.
6. **Persist:** assignments, session, theme, consent, weights, plan settings, dismissed recommendations, import backup and low-bandwidth mode each have a versioned key. Reload restores the exact state.

## 3. Storage

Full schema: `docs/design/05-information-architecture.md` §3 and `data/README.md`.

- `deadline-tracker-assignments-v3` — the only large record set (138 seeded, plus user edits/imports).
- Small preference keys — session, theme, consent, weights, plan settings, dismissed ids, import backup, low-bandwidth.
- Invalid JSON or invalid values fall back to defaults (seeded data, 50/30/20 weights, normalised plan settings), so a corrupted key cannot crash the app.

## 4. What is simulated (and labelled in the UI)

| Simulated | Where labelled | Why |
|---|---|---|
| Sign-in accounts (admin / student / advisor) | "Mock accounts" on the login screen | No backend or real identity provider |
| Semester 2 CSV merge | Import panel copy + report ("simulated merge", sample file) | No SIS integration |
| Course resources and previews | Resources description ("synthetic", "simulated preview") | No live library service |
| Notifications / reminders | Derived from deadlines on every render | No push service; computed client-side |
| Advisor view data | Consent-gated summary of the student's synthetic records | No institutional student-records system |
| Progress percentages | Labelled as completion, not grades | Ethical constraint (no verified grades) |

## 5. Deliberate limits

- Single-device, single-browser persistence; no sync between devices.
- Demo authentication only — not a security boundary.
- Seed data is fictional; dates are generated relative to "today" at seed time and stored, so counts drift as real days pass.
- The app works over `file://` and from any static server; no network calls are required at runtime.

## 6. Why this architecture fits the handbook

- **Complexity is in the logic**, not decoration: scoring, scheduling and CSV validation are pure functions with 24 tests.
- **Separation** lets the same engine run in the browser and under Node, which is what makes the automated tests meaningful.
- **Persistence is explicit and documented**, including recovery from invalid stored data, and each role's data exposure is controlled by the router and consent model rather than hidden CSS.
- **Simulations are visible**, satisfying the transparency requirement instead of pretending to be a live system.