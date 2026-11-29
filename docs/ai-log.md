# AI and Tool Use Log

Required by handbook C.1: document every tool, library, template, asset and AI assistant, and disclose substantial AI help with the prompt, what was accepted and what was changed. Prompts below are **paraphrased summaries of the working sessions**, not verbatim transcripts.

## Tools used

| Tool | Version / role | Used for |
|---|---|---|
| Qoder Desktop (AI coding agent) | Desktop app, Nov 2026 | Code generation, refactoring, test writing, audit scripting, documentation drafting |
| Node.js | v24 (tests run locally) | `node --test`, static server for manual checks |
| axe-core | 4.11.0 (injected into the page) | Automated accessibility scans before/after |
| Lighthouse | 12 (headless Chrome) | Accessibility score before/after |
| Chrome / in-app browser | Chrome 138+ | Manual keyboard, theme, chart and responsive checks |
| Git + GitHub CLI | git 2.x, gh 2.x | Version control and private repository |
| Google Chrome headless | screenshot rendering | Verifying the architecture SVG |

No templates, paid asset packs or third-party UI kits were used. The only external code is axe-core, loaded only during the audit; it is not shipped with the app.

## AI log

| ID | When | Task | Prompt (paraphrased) | What the AI produced / was accepted | What I changed, rejected or verified |
|---|---|---|---|---|---|
| AI-01 | Nov 2026 | Prototype scaffold and features | "Build a static student deadline tracker with three roles, dashboard, assignments, calendar, plan, resources and advisor views" | HTML/CSS/JS shell, hash routing, role-based views, dialogs, toasts | Reviewed role separation (each role sees only its own data); rejected decoration that obscured deadlines; tested in browser |
| AI-02 | Nov 2026 | Synthetic dataset | "Seed 100+ realistic records deterministically, with subjects, statuses and due dates" | `mock-data.js` with 3 users, 7 subjects, 12 curated records and a seeded LCG generator; 138 assignments + 63 resources | Checked counts and reproducibility; documented fields and seeds in `data/README.md`; confirmed no real personal data |
| AI-03 | Nov 2026 | Extract engine and tests | "Move scoring, planning and CSV parsing into a pure module and add automated tests" | `engine.js` (browser + CommonJS) and `tests/engine.test.js` with 24 `node:test` cases | Ran `npm test` until 24/24 passed; checked that completed work scores zero, plans never pass a due date, and weights flip ranking |
| AI-04 | Nov 2026 | Week 12 change request | "Handle a malformed Semester 2 CSV without losing plans, with duplicates, overlaps and undo" | `parseCSV` validation, per-row errors, duplicate skipping, overlap flags, import backup and undo UI | Exercised the sample file and a deliberately messy fixture; verified good rows survive and undo restores state |
| AI-05 | Nov 2026 | Accessibility audit and fixes | "Run axe and Lighthouse before/after, fix WCAG 2.2 AA issues, add keyboard checks" | Audit scripts, contrast token changes, sr-only h1 per view, focus checks | Recalculated contrast manually for flagged pairs; rejected converting visible titles to h1 because it broke heading order; re-ran axe to 0 violations and Lighthouse 0.94 → 1.00 |
| AI-06 | 29 Nov 2026 | Repository and documentation | "Create a private repo with meaningful commits, README and a data dictionary" | Git history, README with demo accounts and AI disclosure, `data/README.md` | Corrected the record count (README said 75 assignments; actual 138 assignments + 63 resources = 201); verified the repo runs from the README |
| AI-07 | 30 Nov 2026 | Research pack and usability kit | "Write personas, scenarios, journey maps, traceable requirements, IA, wireframes, consent, task scripts, SUS and heuristic checklist" | `docs/design/01–06` and `evidence/usability/*` | Checked every requirement maps to a screen/task/test; validated the messy CSV fixture against the real parser (13 imported, 3 malformed, 1 duplicate, 1 overlap); explicitly left sessions/results empty — nothing fabricated |
| AI-08 | 30 Nov 2026 | Computer Graphics component | "Replace the CSS bar chart with a code-generated SVG chart with a zero-based axis and a C.3 rationale" | New `renderWeeklyChart()` SVG output, chart styles, `docs/design/07-cg-component.md` | Verified in light/dark themes, checked the table toggle and console, computed contrast ratios, kept the 320 ms fade disabled under reduced motion |
| AI-09 | 30 Nov 2026 | Architecture diagram and HCI documentation | "Draw the module/data/storage architecture and write this AI log" | `docs/design/08-architecture.md`, `assets/architecture.svg`, this log | Corrected label collisions in the diagram, checked the rendering, and edited every log entry to match what was actually done |

## Working rules applied

- **No fabricated evidence.** Participant counts, SUS scores, quotes, findings and Break-it reports are not written until real sessions/reviews happen. Placeholders in `findings-log.md` and `sessions/` stay empty until then.
- **Everything is explainable.** The author can walk through `engine.js` scoring/planning/CSV logic, the persistence keys, the SVG chart geometry, and the accessibility fixes in the viva.
- **AI output was verified**, not trusted: tests, browser checks, parser runs and audit re-runs were used after each major generation.
- **External material is attributed**: axe-core (Deque) used for auditing only; no copied UI or code beyond that tool.

## Integrity statement

I used the AI assistant for drafting and implementation support as described above, reviewed and modified the output, verified behaviour with the automated tests and browser checks, and take responsibility for the submitted work. Undisclosed use, copied work or fabricated test data is not present.

Author: ______________________  Date: 30 Nov 2026