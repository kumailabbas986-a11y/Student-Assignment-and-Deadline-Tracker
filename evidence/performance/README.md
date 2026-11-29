# Performance check (NFR-04)

NFR-04: *search/filter and plan rebuild stay responsive with 100+ records on a mid-range laptop.*

Measured on 30 Nov 2026 against the real UI, not a synthetic benchmark of the engine alone.

## Environment

| Item | Value |
|---|---|
| Machine | Mid-range laptop, 12 logical cores |
| Browser | Electron 43 / Chromium 150 (Qoder in-app browser), DPR 1.25, 659 × 570 px pane |
| App | `index.html` served from the repository, student role, default seed |
| Data | 138 synthetic assignments (60 pending, 15 in progress) and 63 resources |
| Method | `performance.now()` around the real DOM event handlers, 10 samples each |

The app was served over `http://127.0.0.1:4321` by a five-line static `node` server; no caching or throttling was applied.

## What was measured

1. **Global search** — set `#global-search` to a query and dispatch `input`; time to the next animation frame (handler work plus the resulting DOM update). Queries: report, essay, quiz, project, exam.
2. **Plan rebuild** — on `#plan`, change `#plan-horizon` between 7/14/21 days and dispatch `change`; the rebuild is synchronous, so this is pure rebuild + render time.
3. **Route render** — switch between `#overview` and `#assignments` (scoring the open assignments and re-rendering the list), measured to two animation frames.

## Results

| Interaction | Median | Min | Max | Budget |
|---|---|---|---|---|
| Global search update | 16.4 ms | 3.2 ms | 17.3 ms | < 100 ms feels instant |
| Plan rebuild (138 records, 7–21 days) | 18.6 ms | 17.4 ms | 20.9 ms | < 100 ms |
| Route render (score + list) | 32.7 ms | 16.7 ms | 67.8 ms | < 100 ms |

Raw samples (ms):

- search: 4.5, 3.2, 15.3, 16.6, 17.3, 16.1, 16.2, 16.7, 16.6, 17.0
- plan: 20.9, 17.9, 19.9, 19.6, 19.2, 17.4, 20.1, 17.7, 17.6, 18.0
- route: 67.8, 25.3, 40.1, 16.7, 37.6, 25.9, 37.4, 20.5, 39.2, 28.0

After the run the plan still contained 7 day columns and 14 placed tasks for the 7-day horizon, i.e. the measurement reflects a real rebuild, not a no-op.

## Interpretation

- Every interaction completes well inside the 100 ms "instantaneous" threshold at 138 assignments. Search settles at roughly one frame (16.7 ms), meaning the data work fits inside a single 60 Hz frame; the first samples are faster because fewer result nodes change.
- Plan rebuild is the heaviest synchronous step at ~19 ms, and it includes recomputing scores, placing tasks under capacity limits and re-rendering day columns.
- The 67.8 ms first route sample includes lazy first-paint work; steady-state renders are 16–40 ms.

## Limitations (state these in the viva)

- One machine, one browser engine (Chromium via Electron); Firefox and Safari were not measured.
- The pane was 659 × 570 px, so layout work is smaller than a full 1920 × 1080 window; a full-size window would add paint time, not handler time.
- The dataset is the shipped seed (138/63). A 4× dataset was not tested, so this is evidence for the stated NFR, not a scalability claim.
- Numbers are wall-clock on an unthrottled laptop, not CPU-throttled "low-end device" figures.

## Reproduce

1. Serve the repository root: `node` static server or `npx http-server .`
2. Open the app, sign in as `user` / `User@123`.
3. Run the measurement snippet in the browser console (DevTools) or the in-app browser's script evaluation: set `#global-search` / dispatch `input`, then on `#plan` change `#plan-horizon` and dispatch `change`, timing each with `performance.now()`.