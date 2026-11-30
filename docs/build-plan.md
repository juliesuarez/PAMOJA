# Build plan

Status: Draft 0.2. Last updated: 2026-11-30. Feature IDs (F-xx) come from [product-scope.md](product-scope.md). Live status is in [progress-tracker.md](progress-tracker.md).

## How to use this plan

1. Pick the first task whose dependencies are all done.
2. Do one task at a time. Keep each pull request to one task or a few closely related ones.
3. A task is done only when its "Done when" line is true and the checks pass.
4. Update progress-tracker.md and any doc the task touches (see README rules).
5. Do not start a stretch task before P5 is done.

Effort numbers are my estimate for one focused developer. They are not a promise.

## Milestones

| Milestone | Reached when | After phase | Total effort so far |
| --- | --- | --- | --- |
| M1 Foundation | App shell, tokens, PWA shell, CI and seed data work | P1 | about 1.75 days |
| M2 Fan flow | A fan can register, see tickets, delete data, ask for help | P2 | about 2.75 days |
| M3 Organizer and admin | Org and admin screens work with scope and audit | P4 | about 5.25 days |
| M4 Pitch ready | Split-screen demo, offline, accessibility, deploy done | P5 | about 6.25 days |

## Phases

### P0 Setup (about 0.75 day)

Goal: a clean, checked, installable empty app.

| ID | Task | Done when | Depends on |
| --- | --- | --- | --- |
| P0-01 | Move `index.html` to `prototype/index.html`. Create Next.js app (App Router, TypeScript strict, Tailwind), pnpm, `.nvmrc` | `pnpm dev` shows the home page, `pnpm build` passes, `prototype/index.html` still opens | none |
| P0-02 | Quality tooling: ESLint with complexity rules, Prettier, Vitest, Playwright, knip, jscpd, husky and lint-staged | `pnpm check` runs all of them and passes on the empty app | P0-01 |
| P0-03 | Design tokens from ui-tokens.md as CSS variables, three fonts via `next/font`, light and dark themes | A token preview page renders every token. `pnpm check:contrast` passes | P0-01 |
| P0-04 | PWA shell: manifest, icons, service worker, offline page. Resolve library decision LD-02 | Lighthouse says installable. App opens offline after one visit | P0-01 |
| P0-05 | Security headers and CSP in `next.config.ts` | Headers visible on every route. No CSP errors in console | P0-01 |
| P0-06 | CI workflow with checks, secret scan, dependency audit | A test pull request runs all checks green | P0-02 |
| P0-07 | Copy lint script (Q-01) and docs check script (Q-04) | Scripts fail on a banned word, an em dash and a broken doc link, and pass on clean input | P0-02 |
| P0-08 | Theme switch: System, Light, Dark, saved as `pamoja:theme`, applied before first paint (F-20) | Choice survives reload. No flash on load. System setting changes are followed in System mode | P0-03 |

Testing: CI green. Manual install on a phone.

### P1 Data layer and seed (about 1 day)

Goal: all data logic works with tests, before any screen.

| ID | Task | Done when | Depends on |
| --- | --- | --- | --- |
| P1-01 | Shared types and zod schemas | Types compile. Schema tests cover valid and invalid input | P0-01 |
| P1-02 | `DataStore` interface, `LocalStore`, `MemoryStore` | Same test suite passes against both stores | P1-01 |
| P1-03 | Seed generator and `seed.json` (3 countries, 6 stadiums, 8 matches, about 60 fans, 3 orgs, 3 demo logins, sample broadcasts and audit entries). Load and reset | Running it twice gives identical output. Loader rejects bad data | P1-02 |
| P1-04 | Session service (demo login, role) and route guards | Wrong role is redirected. Test covers each role | P1-02 |
| P1-05 | Audit service | Every action in architecture.md section 7 can be written. No phone numbers in entries (test) | P1-02 |
| P1-06 | Event bus (BroadcastChannel with `storage` fallback) | Two test contexts receive each other's events | P1-02 |
| P1-07 | i18n: dictionaries and lookup, English and Swahili for the fan flow | Missing-key test passes. Language persists | P0-01 |
| P1-08 | Privacy helpers: phone mask, ticket normalizer, retention date | Unit tests for edge cases (spaces, lowercase, wrong length) | P1-01 |

Testing: unit tests, 90 percent line coverage on `src/features` and `src/lib`.

### P2 Fan flow (about 1 day)

Goal: F-01 to F-07 for fans.

| ID | Task | Done when | Depends on |
| --- | --- | --- | --- |
| P2-01 | App shell, demo banner, landing page with role chooser, role switcher (F-07), navigation per device class (ui-rules.md section 10) | Three accounts sign in with one tap. Right navigation shows at the six test sizes | P1-04 |
| P2-02 | Ticket form with live stub, fixture list plus Other match, validation and duplicate rule (F-01) | Duplicate code is rejected. Errors show next to the field. Other match saves venue and date | P1-03, P1-08 |
| P2-03 | Demo phone code step (F-02) | Any 6 digits pass. Hint is visible. Fewer than 6 digits fail | P2-02 |
| P2-04 | Ticket card, My tickets, ticket detail (F-03) | Masked phone shown. List survives reload | P2-03 |
| P2-05 | Delete my data (F-04) | Record is gone. Code can be registered again. Audit entry has no phone | P2-04, P1-05 |
| P2-06 | Safety actions and incident creation (F-05) | "I need help" shows up in the organizer incident list (test with MemoryStore) | P2-04 |
| P2-07 | Language toggle on every screen (F-06) | All fan screens switch language with no missing text | P1-07 |

Testing: component tests per screen, one Playwright flow (register to ticket card).

### P3 Organizer (about 1.5 days)

Goal: F-08 to F-13.

| ID | Task | Done when | Depends on |
| --- | --- | --- | --- |
| P3-01 | Dashboard tiles, bars, filters, scope by organization, Unassigned bucket (F-08) | An org sees only its stadiums plus the Unassigned bucket (test) | P1-03, P1-04 |
| P3-02 | Fan table with masked phones, pagination at 25 | No unmasked phone in the DOM (test) | P3-01 |
| P3-03 | Search by ticket code or phone (F-09) | Result under 300 ms with seed data. Audit entry written | P3-02 |
| P3-04 | Reveal with confirm, reason, 30 second timeout (F-10) | Number hides again. Audit entry written | P3-02 |
| P3-05 | CSV export with masked default, full-number option with reason, formula safety, follows the current filter (F-11) | Payload test passes. File opens in Excel and LibreOffice | P3-02 |
| P3-06 | Broadcast composer, templates, confirm, simulated delivery, fan Messages list and toast (F-12) | Status moves queued to sent to delivered. Some failures appear. Message shows in the fan Messages list | P1-06 |
| P3-07 | Incident list and status changes (F-13) | Open, acknowledged, closed all work. Live update from fan help request | P2-06 |
| P3-08 | Org audit view (part of F-15) | Org sees only its own entries | P1-05 |

Testing: Playwright flows for search and reveal, export, broadcast. Unit tests for export safety.

### P4 Admin (about 1 day)

Goal: F-14 to F-16 and F-19.

| ID | Task | Done when | Depends on |
| --- | --- | --- | --- |
| P4-01 | Entity tables with simple edit forms for orgs, stadiums, matches, users (F-14) | Edits persist and show in the org views | P1-03 |
| P4-02 | Full audit log with filters (F-15) | Filter by actor, action and date works | P1-05 |
| P4-03 | Retention clock and simulated purge (F-16) | Date shows 2027-08-16 for end date 2027-07-17. Purge empties registrations and logs it | P1-08 |
| P4-04 | Reset demo data (F-19) | Reset restores seed and writes an audit entry | P1-03 |

Testing: unit tests for retention math. Playwright for reset.

### P5 Demo mode, polish, deploy (about 1 day)

Goal: F-17, F-18 and pitch readiness.

| ID | Task | Done when | Depends on |
| --- | --- | --- | --- |
| P5-01 | Split-screen demo mode with step list (F-17) | Broadcast appears on the fan phone under 1 second | P3-06 |
| P5-02 | Offline behavior and install prompt (F-18). Mobile tasks M-01 to M-05 in mobile.md | Register form works offline. Install prompt shows on supported browsers | P0-04, P2-02 |
| P5-03 | Accessibility and layout pass: axe on all routes, keyboard, screen reader spot check, six device test sizes in both orientations | No serious axe issues. All actions reachable by keyboard. No layout break at the test sizes | P4-04 |
| P5-04 | Performance pass against budgets in architecture.md | Lighthouse 90 or higher. Budgets met | P5-01 |
| P5-05 | Run release security checklist (security.md section 13) | Every box ticked | P5-04 |
| P5-06 | Deploy to Vercel. Smoke test on a real Android phone | Public URL works. Install and offline tested on the device | P5-05 |
| P5-07 | Write the 5 minute demo script and add it to the docs index | Script lists each click and what to say. Added to README table | P5-06 |

Testing: full Playwright suite, Lighthouse run, manual device test.

## Stretch tasks (after P5 only)

| ID | Task | Notes |
| --- | --- | --- |
| S-01 | Optional gate or zone field and broadcast targeting by gate | Needs open question 5 answered |
| S-02 | Draft `prisma/schema.prisma` for v2 | Not imported by v1 code |
| S-03 | Spike: real SMS code in a provider sandbox | Server code needed. Only with fake numbers you own |
| S-04 | Native Swahili review of all text | Needs a reviewer |

## Quality, AI slop and security tooling tasks

These are already in the phases above, listed here so none is forgotten.

| Need | Task IDs |
| --- | --- |
| Code smell gates (ESLint, knip, jscpd) | P0-02 |
| Copy and doc slop checks | P0-07 |
| Contrast and accessibility checks | P0-03, P5-03 |
| Secret scan and dependency audit | P0-06 |
| Security headers and CSP | P0-05 |
| Release security checklist | P5-05 |
