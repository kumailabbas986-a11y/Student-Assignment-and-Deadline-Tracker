# Data dictionary

All records are synthetic. Nothing in this folder or in `mock-data.js` comes from a
real student, course or institution.

## Record counts

| Store     | Records | Source                                            |
| --------- | ------- | ------------------------------------------------- |
| users     | 3       | Hand-written demo accounts in `mock-data.js`      |
| subjects  | 7       | Hand-written in `mock-data.js`                    |
| assignments | 138   | 12 curated + 7 subjects x 18 seeded records       |
| resources | 63      | 7 subjects x 9 seeded topic records               |

Seeded assignment status mix: pending 60, in progress 15, submitted 16, completed 47.

## users

| Field       | Type   | Notes                                     |
| ----------- | ------ | ----------------------------------------- |
| id          | string | `mock-admin`, `mock-user`, `mock-advisor` |
| username    | string | `admin`, `user`, `advisor`                |
| email       | string | `*@tracker.local` (fictional)             |
| password    | string | Demo only, shown on the login screen      |
| role        | string | `admin` \| `user` \| `advisor`            |
| displayName | string | Full name shown in the UI                 |
| shortName   | string | Name used in the topbar                   |

## subjects

| Field       | Type   | Notes                                  |
| ----------- | ------ | -------------------------------------- |
| id          | string | e.g. `hci`, `discrete`                 |
| code        | string | e.g. `HCI-501`                         |
| name        | string | Full subject name                      |
| shortName   | string | Compact label for cards                |
| teacher     | string | Instructor name (fictional)            |
| color       | string | Theme token: purple, blue, amber, ...  |
| icon        | string | SVG sprite id prefix                   |
| description | string | One-line subject summary               |

## assignments

| Field         | Type   | Notes                                                    |
| ------------- | ------ | -------------------------------------------------------- |
| id            | string | Curated (`hci-usability-report`) or seeded (`gen-hci-01`) |
| subjectId     | string | FK to subjects.id                                        |
| title         | string | Assignment title                                         |
| dueDate       | string | `YYYY-MM-DD`                                             |
| priority      | string | `high` \| `medium` \| `low`                              |
| status        | string | `pending` \| `in-progress` \| `submitted` \| `completed` |
| notes         | string | Short instructions                                       |
| semester      | string | Optional; set on seeded and imported records             |
| createdAt     | string | ISO timestamp                                            |
| submittedAt   | string | Optional; ISO timestamp                                  |
| submissionNote| string | Optional; student's submission comment                   |
| reviewedAt    | string | Optional; admin review timestamp                         |
| importedAt    | string | Optional; set by the CSV import                          |

## resources

| Field     | Type   | Notes                                                     |
| --------- | ------ | --------------------------------------------------------- |
| id        | string | `res-<subject>-<nn>`                                      |
| subjectId | string | FK to subjects.id                                         |
| title     | string | Resource title                                            |
| type      | string | Lecture notes, Reading, Past paper, Lab manual, Video, Template |
| summary   | string | One-line description                                      |
| updatedAt | string | `YYYY-MM-DD`                                              |

## Generation

`mock-data.js` builds the seeded records at load time with a small linear
congruential generator (`createSeededRandom`) so every reload produces the same
workspace:

- Assignments: seed `20261130`; per subject, 18 records with due dates offset from
  today by a random -40..+40 days; status chosen by offset (past records skew to
  submitted/completed, future records to pending/in-progress).
- Resources: seed `20261201`; per subject, 9 topic titles with rotating types.

To regenerate with different data, change the seeds or the per-subject loop count in
`mock-data.js`; counts in this table scale with those values.