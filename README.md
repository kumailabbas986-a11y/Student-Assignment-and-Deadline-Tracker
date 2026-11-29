# Student Assignment & Deadline Tracker

HCI Project 01 — Adaptive University Learning Portal (5th Semester CCP).

A static, dependency-free prototype: plain HTML, CSS and JavaScript with localStorage
persistence. No build step is required.

## Features

- Three strictly separated roles — admin, student, advisor — with role-specific screens
- Dashboard, assignments (filter, search, sort, priority scores), submissions review,
  calendar, weekly study plan, resources and an advisor overview
- Priority scoring engine (urgency, importance, workload) with configurable weights
- 7/14/21-day study plan scheduler with daily capacity and earliest/latest modes
- Semester 2 CSV import with per-row validation, duplicate detection, overlap warnings
  and a one-click undo
- Low-bandwidth mode, dismissible recommendations, theme toggle
- 201 synthetic records (138 assignments, 63 resources) for demonstration

## Run

Open `index.html` directly in a browser (works over `file://`), or serve the folder:

```bash
npx serve .
```

Demo accounts (shown on the login screen):

| Role    | Username | Password      |
| ------- | -------- | ------------- |
| Admin   | admin    | Admin@123     |
| Student | user     | User@123      |
| Advisor | advisor  | Advisor@123   |

## Test

```bash
npm test
```

Runs 24 automated tests (`node:test`) covering the scoring engine, study-plan
scheduler and CSV parser. Requires Node 18+.

## Structure

```
index.html            app shell, all screens and dialogs
style.css             layout, components, themes, responsive rules
mock-data.js          seeded subjects, assignments and resources
engine.js             pure logic: scoring, planning, CSV parsing (browser + Node)
script.js             app wiring: router, rendering, events, persistence
tests/engine.test.js  automated tests for engine.js
data/README.md        data dictionary and seeded generation
report/               Part H report skeleton (DOCX) with the six required tables
slides/               Part I presentation deck (PPTX, 12 slides)
docs/design/          personas, scenarios, journey map, requirements, IA, wireframes, CG, architecture
docs/ai-log.md        tool and AI disclosure log
hurdle-log/           Hurdle Log and Week 12 impact analysis
evidence/accessibility/  axe and Lighthouse before/after evidence
evidence/usability/   consent form, task scripts, SUS, heuristic checklist, findings log
evidence/performance/ search and plan rebuild timings (NFR-04)
evidence/screenshots/  interface captures and generated figures, with provenance
evidence/tests/       full npm test output
```

`engine.js` exposes the same API as `window.TrackerEngine` in the browser and as a
CommonJS module for the test suite.

## AI and tool disclosure

This project was developed with assistance from an AI coding agent (Qoder Desktop)
and versioned with Git and the GitHub CLI. Behaviour was verified with the automated
test suite and manual browser testing. The author reviewed the code and is
responsible for the final submission.