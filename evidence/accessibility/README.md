# Accessibility audit — before / after

Prototype: Student Assignment & Deadline Tracker (HCI Project 01).
Date: 2026-11-30. Target: WCAG 2.2 AA.

## Method

- **axe-core 4.11.0** injected into every state (login, 3 roles × all routes,
  assignment dialog, submission dialog, CSV import report), each scanned in
  **light and dark** themes: 38 state/theme scans.
- **Lighthouse 12** accessibility category on the login page (headless Chrome).
- **Keyboard checks**: focus trap inside dialogs, Escape closes the dialog,
  skip link present, focus-visible outlines.
- Not covered here: manual screen-reader pass (NVDA/VoiceOver) and 200% zoom,
  which axe and Lighthouse cannot verify.

## Before

- Lighthouse: **0.94**, one failing audit (`color-contrast`): login submit
  button 2.92:1 in dark theme.
- axe: **1,671 colour-contrast nodes** and **24 "page has no h1"** nodes across
  36 scans. Failing pairs:

| Pair (light theme)                    | Ratio  | Example elements                    |
| ------------------------------------- | ------ | ----------------------------------- |
| #9298aa on white / #f0f2f8            | 2.85   | captions, meta, weight hints        |
| #686f84 on #f0f2f8                    | 4.47   | demo "Use" badges, permission note  |
| #6657e8 on #eeecff                    | 4.41   | course tags, priority badges        |
| #e59a37 on #fff5e5                    | 2.15   | amber tags, capacity chips          |
| #dc5368 on white                      | 3.83   | overdue labels, destructive actions |
| #4d8df7 on #eaf2ff / white            | 2.88/3.24 | blue tags, links                 |
| #159da5 on #e4f7f8                    | 2.96   | cyan tags                           |
| #18ad88 on #e6f8f2                    | 2.58   | green tags                          |
| #5865c9 on #edf0ff                    | 4.49   | indigo tags                         |

- Dark theme: white on primary #9487ff (2.92) for every filled button; muted
  calendar days 2.08; advisor avatar 3.54; badge text 4.39.
- Views without a level-one heading: Assignments, Submissions, Calendar,
  Study plan, Resources, Advisor overview.

## What changed

- `style.css`: darker accent tokens for light theme (`--text-faint #626a7d`,
  `--text-soft #5f667a`, `--text-soft-strong`, primary `#5f50df`, red `#c63a4f`,
  amber `#9a6512`, blue `#2360c9`, cyan `#0d6e75`, green `#0c7357`,
  indigo `#4f5cbd`); dark `--text-faint #8a92a8`.
- New `--primary-fill` / `--primary-fill-hover` tokens used by filled buttons,
  today's calendar number and chart label: white text passes in both themes
  (dark fill `#5b4bd8`).
- Calendar outside days: removed 0.48 opacity.
- Dark-theme overrides: advisor avatar text and untyped resource badges use
  `--primary`; typed badges keep their own colours.
- `index.html`: visually hidden h1 (`sr-only`) added to the Assignments,
  Submissions, Calendar, Study plan, Resources and Advisor views; visible h2
  titles unchanged.

## After

- Lighthouse: **1.00**, no failing audits (`lighthouse-login-after.json`).
- axe: **0 violations** across all 38 state/theme scans
  (`axe-scans-after.json`).
- Keyboard: Tab stays inside the open dialog (14-step cycle verified),
  Escape closes it, dialog fields receive focus on open, skip link present.

## Evidence files

- `lighthouse-login-before.json` / `lighthouse-login-after.json`
- `axe-scans-before.json` / `axe-scans-after.json` (raw axe results per state)

## Known limitations

- Contrast was verified with automated tools; manual screen-reader and zoom
  checks are still to be recorded in the usability report.
- The toast notification animates in/out; a scan taken mid-fade can report its
  blended colours (transient, not a stable state).