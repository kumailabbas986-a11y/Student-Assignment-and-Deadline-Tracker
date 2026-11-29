# NVDA pass — ACC-08 protocol

Short screen-reader walkthrough of the core journey, to be run by the project author (or a peer) before submission. ACC-08 asks for a *documented* pass, not a full audit: eight checks, about 20 minutes.

Fill the **Result** and **Notes** columns after running it. Leave nothing as "pass" unless NVDA actually said it. Delete this instruction line when the table is filled.

## Setup

1. Windows laptop, speakers or headphones.
2. Install NVDA from https://www.nvaccess.org/download (free, current version).
3. Start NVDA, then open the prototype (serve the folder and use the URL, or open `index.html` directly).
4. Browsers: Edge or Chrome. Keep **Browse mode** on for reading; press `Insert + Space` to switch to **Focus mode** inside a form.
5. Useful keys: `Insert + Down` read all, `H` next heading, `D` next landmark, `F` next form field, `B` next button, `T` next table, `Insert + T` window title, `Ctrl` stop speech.

Record in the header: date, NVDA version, browser and version.

| Field | Value |
|---|---|
| Date | |
| NVDA version | |
| Browser / version | |
| Run by | |

## Checks

| # | Step | What NVDA should announce | Result | Notes |
|---|---|---|---|---|
| N1 | Open the app, let the page load | Page title with "Student Assignment & Deadline Tracker"; a level-1 heading "Sign in to your workspace"; the form fields have names (identifier, password), not "edit" | | |
| N2 | Sign in as `user` / `User@123` with the keyboard only (`Tab`, type, `Enter`) | No silent focus stops; the submit button is announced with its name | | |
| N3 | On the dashboard, `Insert + Down` from the top | One h1, then the next-deadline card read as text with the due date and "X days"; the weekly chart announces its aria-label summary, and "View as table" reports collapsed | | |
| N4 | Activate "View as table" | Button announces expanded; the table has a caption and column headers (day, due, completed) | | |
| N5 | Go to Assignments, read the first three cards | Each card reads title, subject, status as a word, score, and the reason; done/submitted items are not in the ranked list | | |
| N6 | Open the weight sliders, change one, then reset | Sliders announce name, current value and units; the ranking order change is perceivable by re-reading, not only by colour | | |
| N7 | Go to Study plan, change horizon or capacity | A live status message is announced after the rebuild ("Plan rebuilt…" style), and unplaced tasks are readable if present | | |
| N8 | Submit an assignment from a subject page: confirm the dialog, then check Submissions | Dialog announces its name and traps focus; `Escape` closes it and focus returns to the trigger; the item appears on Submissions with note and time | | |

Admin/advisor spot checks (optional, 5 minutes): import a malformed CSV and hear the row errors announced; sign in as the advisor and confirm a non-consenting student is described as restricted, with no data read aloud.

## How this feeds the report

- Result column: pass or issue for each of N1–N8.
- Any issue becomes an entry in section 9 (accessibility) and, if it needs a fix, a finding row in the redesign round.
- Paste the filled table into `report/HCI_Proj01_Report.docx` at section 9.4 and mark ACC-08 with this file's date.
- Update `docs/design/04-requirements.md` ACC-08 status from "Outstanding" to "Implemented" only after the table is filled with real observations.

## Known limits of this pass

- One screen reader (NVDA), one browser. VoiceOver/Safari and mobile screen readers are not covered.
- A single reviewer; no inter-rater reliability.
- The pass checks announcement quality, not full WCAG conformance — that is covered by the axe and Lighthouse evidence in this folder.