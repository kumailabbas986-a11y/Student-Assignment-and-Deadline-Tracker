# Portfolio screenshots

Captured on 30 November 2026 from the local build (`index.html` served at
`http://127.0.0.1:4321`) using headless Chrome 150 at 1440 × 1000 CSS px,
device scale 2, with a fresh browser profile and the seeded synthetic dataset.
Admin-only import evidence was captured last, so every student and advisor
screenshot shows the un-imported dataset (91 due, 47 completed). No data was
edited between captures; each screen is the app's own output.

| File | Role | Route | What it shows |
| ---- | ---- | ----- | ------------- |
| `01-login.png` | — (signed out) | `index.html` | Login screen with the demo-account hint |
| `02-dashboard.png` | student | `#dashboard` | Overview: greeting, progress, stat tiles, subject cards |
| `03-chart-table.png` | student | `#dashboard` (weekly panel) | Workload chart plus the equivalent table after "View as table" (dark theme) |
| `03b-chart-table-light.png` | student | `#dashboard` (weekly panel) | The same chart and table in the light theme |
| `04-assignments.png` | student | `#assignments` | Priority tuning: three weight sliders and the ranked top three with reasons |
| `05-plan.png` | student | `#plan` | Study-plan builder at 21 days × 4 tasks: day cards, scores, capacity status |
| `06-import-report.png` | admin | `#assignments` (import panel) | Semester 2 import of `evidence/usability/fixtures/messy-semester2.csv`: 13 imported, 4 skipped with row numbers and reasons, 2 overlaps flagged |
| `07-admin-dashboard.png` | admin | `#dashboard` | Admin overview: submissions awaiting review, subject management |
| `08-advisor-overview.png` | advisor | `#advisor` | Consent-gated student overview with the default "Not shared" state |
| `09-mobile-dashboard.png` | student | `#dashboard` at 390 × 844 px | Narrow-viewport reflow: hamburger navigation, stacked tiles |

Three diagrams in the same folder are generated figures rather than UI captures.
`render-figs.mjs` (kept outside the repository) renders them through the same
headless Chrome session at device scale 2:

| File | Source | What it shows |
| ---- | ------ | ------------- |
| `10-journey-map.png` | `docs/design/03-journey-map.md`, table J1 | Seven-step student journey with pain point and design response per step, plus moments of truth and failure branches |
| `11-wireframes.png` | `docs/design/06-low-fi-wireframes.md`, W1–W3 | Login, dashboard and assignments wireframes, extracted verbatim from the code blocks |
| `12-architecture.png` | `docs/design/assets/architecture.svg` | The committed architecture SVG rendered to PNG |
| `13-sitemap.png` | `docs/design/05-information-architecture.md`, §1 | Nine routes in one shell with admin, student and advisor visibility |

`10` is a redraw of the Markdown table as a diagram; the wording is the table's,
not new content. `11` embeds the Markdown code blocks unchanged.

`06-import-report.png` was produced by uploading the fixture file through the
real file input, so its counts are the app's report for that fixture: 13 of 17
rows imported, 4 skipped (rows 5, 7, 12, 14), 2 same-day overlaps flagged and
kept, matching FR-13 and slide 8 of the deck.

`05-plan.png` shows the plan at 21 days × 4 tasks: 73 of 75 open tasks placed,
with the two overdue tasks the scheduler cannot place inside the window named
in the status line. The panel below the crop lists them individually.

All assignments, subjects and people shown are synthetic demonstration data.