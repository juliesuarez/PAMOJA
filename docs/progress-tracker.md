# Progress tracker

Status: Draft 0.2. Last updated: 2026-11-30. This is the only doc that is edited every session. Plan: [build-plan.md](build-plan.md).

## How to update it

1. At the start of a session, read "Current phase" and "Open questions".
2. When you start a task, set its status to `In progress` and put your role in Owner.
3. When a task's "Done when" is true and `pnpm check` passes, set it to `Done` with the date.
4. At the end of the session, add one line to the session log, list changed files in the file changes log, and list changed docs in the doc changes log.
5. Record every decision and every security finding the day it happens.
6. Do not rewrite old log lines. Add new ones.

## Status values

`Not started`, `In progress`, `Blocked` (say why), `Done` (add date), `Dropped` (say why).

## Current phase

P0 Setup. The rebuild has not started. A working prototype, `index.html`, exists and is the reference. Docs were created and then aligned to it on 2026-11-30.

## Phase status

| Phase | Status | Effort estimate |
| --- | --- | --- |
| P0 Setup | Not started | 0.75 day |
| P1 Data layer and seed | Not started | 1 day |
| P2 Fan flow | Not started | 1 day |
| P3 Organizer | Not started | 1.5 days |
| P4 Admin | Not started | 1 day |
| P5 Demo mode, polish, deploy | Not started | 1 day |

## Tasks

Owner values: `Lead dev` or `AI agent`.

| ID | Task | Status | Owner | Date done |
| --- | --- | --- | --- | --- |
| P0-01 | Move index.html to prototype/, Next.js app, TypeScript strict, Tailwind, pnpm | Not started | | |
| P0-02 | Quality tooling | Not started | | |
| P0-03 | Design tokens, fonts, themes | Not started | | |
| P0-04 | PWA shell | Not started | | |
| P0-05 | Security headers and CSP | Not started | | |
| P0-06 | CI, secret scan, dependency audit | Not started | | |
| P0-07 | Copy lint and docs check scripts | Not started | | |
| P0-08 | Theme switch (System, Light, Dark) | Not started | | |
| P1-01 | Types and zod schemas | Not started | | |
| P1-02 | DataStore, LocalStore, MemoryStore | Not started | | |
| P1-03 | Seed generator and loader | Not started | | |
| P1-04 | Session and route guards | Not started | | |
| P1-05 | Audit service | Not started | | |
| P1-06 | Event bus | Not started | | |
| P1-07 | i18n | Not started | | |
| P1-08 | Privacy helpers | Not started | | |
| P2-01 | Shell, landing, role switcher | Not started | | |
| P2-02 | Ticket form with live stub and Other match | Not started | | |
| P2-03 | Demo phone code step | Not started | | |
| P2-04 | Ticket card and My tickets | Not started | | |
| P2-05 | Delete my data | Not started | | |
| P2-06 | Safety actions and incidents | Not started | | |
| P2-07 | Language toggle | Not started | | |
| P3-01 | Dashboard and filters | Not started | | |
| P3-02 | Fan table | Not started | | |
| P3-03 | Search | Not started | | |
| P3-04 | Reveal | Not started | | |
| P3-05 | CSV export | Not started | | |
| P3-06 | Broadcasts | Not started | | |
| P3-07 | Incidents | Not started | | |
| P3-08 | Org audit view | Not started | | |
| P4-01 | Entity tables | Not started | | |
| P4-02 | Full audit log | Not started | | |
| P4-03 | Retention clock and purge | Not started | | |
| P4-04 | Reset demo data | Not started | | |
| P5-01 | Split-screen demo | Not started | | |
| P5-02 | Offline and install (includes M-01, M-02, M-03, M-05) | Not started | | |
| P5-03 | Accessibility pass (includes M-04) | Not started | | |
| P5-04 | Performance pass | Not started | | |
| P5-05 | Release security checklist | Not started | | |
| P5-06 | Deploy and device smoke test | Not started | | |
| P5-07 | Demo script | Not started | | |
| S-01 to S-04 | Stretch tasks | Not started | | |

## Decisions log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-11-30 | Main goal of the rebuild is to pitch to clients and show them the product | Owner's stated goal |
| 2026-11-30 | Prisma, hosted Postgres and Auth.js were considered, then deferred to v2. v1 has no real backend and uses demo data for everything | Owner changed their mind to keep v1 fast and safe |
| 2026-11-30 | Phone verification in v1 is a fake code | Follows from no backend |
| 2026-11-30 | Data layer sits behind a `DataStore` interface | Makes the v2 database swap small |
| 2026-11-30 | Fans do not need an account in v1 | Faster registration |
| 2026-11-30 | Privacy wording is "designed with these laws in mind", not "compliant" | No legal review yet |
| 2026-11-30 | Gate or zone field and targeting are a stretch task (S-01) | Not in the owner's product definition for v1 |
| 2026-11-30 | Excel export is masked by default. Full numbers need a reason and are logged | Privacy by design. Owner to confirm (open question 4) |
| 2026-11-30 | Rebuild stays the plan. `index.html` is the reference. Docs follow its colors (with 4 contrast fixes), fonts (Archivo, Inter, JetBrains Mono), 16 px text, ticket stub layout and organizer view. Token names follow the docs, with a name map in ui-tokens.md. Defaults for the rest: Vercel, Lucide icons, 48 px tap size, docs elevation and motion tokens, `pamoja:` storage keys, 1040 and 1120 px content widths | The first docs were written without reading the repo. Blair asked for the recommended answer on the rest, because this is a demo |
| 2026-11-30 | Changes to earlier rows: export is CSV, not Excel (still masked by default). Consent text says "handled under" the three acts, not "designed with these laws in mind". Split-screen stays in v1. Fans pick a match from a fixture list or "Other match", and Other-match fans are visible to every organizer. Added a theme switch (System, Light, Dark) and navigation per device class | Blair's answers. The consent wording is a legal claim that needs review. Other-match visibility breaks the stadium scope rule for those rows |

## Open questions

See product-scope.md section 12 (questions 1 to 8), mobile.md section 15, and library decisions LD-01 to LD-04 in library-docs.md. Add new ones here with a date.

| Date | Question | Owner | Answer |
| --- | --- | --- | --- |
| 2026-11-30 | Does the existing code in the GitHub repo contain anything to reuse? Check before P0-01 and record the answer | Lead dev | Yes. The whole prototype, `index.html`. See the decisions log |
| 2026-11-30 | Open items from the alignment: how the GitHub Pages demo stays up after `index.html` moves, the repo owner's contribution rules, tournament dates and name, keeping the + in CSV phone cells, UTF-8 byte order mark in Excel, mask grouping for numbers that are not 9 digits, how security headers are set on the chosen hosting, Archivo width axis through `next/font` | Lead dev | |

## Security findings

| Date | Finding | Severity | Status | Fix |
| --- | --- | --- | --- | --- |
| | None yet | | | |

## Session log

| Date | Who | What happened |
| --- | --- | --- |
| 2026-11-30 | AI agent | Reviewed the live demo, agreed v1 scope, created the 15 project docs |
| 2026-11-30 | AI agent | Read the repo, compared the docs to `index.html`, asked Blair the alignment questions, updated the docs. Nothing committed |

## File changes log

| Date | Files |
| --- | --- |
| 2026-11-30 | Created `docs/` with 15 markdown files. No code yet |
| 2026-11-30 | Rewrote `docs/ui-tokens.md`. Edited the other docs. No code changed |

## Doc changes log

| Date | Doc | Change |
| --- | --- | --- |
| 2026-11-30 | All 15 docs | First draft |
| 2026-11-30 | ui-tokens.md, README.md, project-overview.md, product-scope.md, architecture.md, project-structure.md, build-plan.md, code-standards.md, development.md, library-docs.md, ui-rules.md, ui-registry.md, mobile.md, security.md | Aligned to the prototype `index.html`. See the decisions log |

## Notes for later

- The first docs were written without reading the repo. They were aligned to `index.html` on 2026-11-30.
- The prototype is one `index.html`: inline CSS and JavaScript, `localStorage` key `pamoja-demo-db`, no build, no tests. Its Organizers tab is open to every visitor.
- Do not copy these prototype behaviors into the rebuild: gold focus ring and `--line` input border (fail contrast), 15 px inputs (iOS zoom), gold text on gold-soft at 14 px (4.12:1), CSV with a leading `'` on every phone cell and no tab guard, export that ignores the current filter, em dashes in UI text, Claude artifact leftovers (sign-in text, `acquire` lease, `PREVIEW` flag).
- Stadium names, fixtures, ticket code format and tournament dates are placeholders until confirmed with the organizers.
- Swahili text needs a native review before the first pitch.
- Add the demo script to the README table when P5-07 is done.
- Before any real data: complete the production gate in security.md section 17.
