# Findings, Prioritisation and Redesign Log

This is the working log for the usability round. It must contain **8 prioritised findings** from real sessions and peer heuristic reviews, followed by a **full redesign round with retest**. Nothing in this file may be filled with invented participants or metrics.

## Method

1. Sources: task observations (`sessions/P0X.md`), SUS comments, two heuristic reviews (`heuristic-checklist.md`), and the completed accessibility audit (closed items below).
2. Merge duplicates; keep the strongest evidence per issue.
3. Priority = **severity (0–4) × frequency (1–3)**:
   - Severity: 0 not a problem · 1 cosmetic · 2 minor · 3 major · 4 catastrophic (Nielsen).
   - Frequency: 1 = one participant/one screen · 2 = several participants or roles · 3 = every participant or blocks the core journey.
4. Keep the top 8 in the table. Park the rest in "Not addressed" with a reason.
5. After the redesign, retest the affected tasks with at least 3 participants and record before/after.

## Seeded and closed — accessibility audit (not counted in the 8)

These were found and fixed before the usability round; they are included because the report's redesign evidence starts here. Evidence: `evidence/accessibility/`.

| ID | Finding | Source | Severity × frequency | Change | Verification | Status |
|---|---|---|---|---|---|---|
| A1 | 1,671 text nodes below 4.5:1 contrast in light/dark themes (worst pair 2.92) | axe 4.11.0, Lighthouse 12 | 4 × 3 | Reworked colour tokens (`--text-soft`, `--primary-fill`, status colours) in both themes | axe contrast violations 1,671 → 0; Lighthouse accessibility 0.94 → 1.00 | Closed |
| A2 | 24 views had no h1 (heading structure started at h2) | axe | 2 × 2 | Added sr-only h1 per view; kept visible h2 titles to preserve heading order | axe missing-h1 24 → 0; 0 violations after | Closed |

## Prioritised usability findings (8)

| ID | Finding (evidence) | Source | Severity | Frequency | Priority | Requirement | Planned change | Retest task | Status |
|---|---|---|---|---|---|---|---|---|---|
| F01 | | | | | | | | | Open |
| F02 | | | | | | | | | Open |
| F03 | | | | | | | | | Open |
| F04 | | | | | | | | | Open |
| F05 | | | | | | | | | Open |
| F06 | | | | | | | | | Open |
| F07 | | | | | | | | | Open |
| F08 | | | | | | | | | Open |

**Finding-writing rule:** state the observed behaviour, the participant(s) and task, and the consequence. "T3: P02 and P04 set capacity to 1, did not notice the unplaced message below the fold, and believed all work was planned" is a finding. "The plan page is confusing" is not.

## Redesign round

| Finding | Change made (what, where) | Evidence (commit / screenshot) | Retest participants | Before | After | Verdict |
|---|---|---|---|---|---|---|
| F01 | | | | | | |
| F02 | | | | | | |
| F03 | | | | | | |
| F04 | | | | | | |
| F05 | | | | | | |
| F06 | | | | | | |
| F07 | | | | | | |
| F08 | | | | | | |

Verdicts: **Fixed** (criterion met by all retest participants) · **Improved** (fewer errors/less time, issue remains) · **Not fixed** (honest negative result, log why) · **Reverted** (change caused a worse problem).

## SUS summary

| Round | Participants | Mean SUS | Range | Notes |
|---|---|---|---|---|
| Round 1 | | | | |
| Retest | | | | |

## Not addressed (parked)

| Finding | Reason parked | Suggested future work |
|---|---|---|
| | | |

## Reporting

Use this file to populate the report's *Usability findings*, *Test results* and *Design decision log* tables, and the presentation's "what the evidence changed" slide. Keep the before/after screenshots in `evidence/usability/screenshots/`.