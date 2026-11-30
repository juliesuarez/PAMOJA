# Library docs

Status: Draft 0.2. Last updated: 2026-11-30.

No versions are pinned yet because nothing is installed. When a library is installed (task P0-01 and later), write the exact version here in the same pull request. Do not guess versions from memory.

## Rules for adding a library

Before any `pnpm add`, add a row to the "Proposed" table below and answer all five questions.

1. **Need.** What can we not do cleanly with the browser, React or Next.js alone?
2. **Size.** What does it add to the bundle (gzip)? Check on bundlephobia or by building. Heavy libraries load on demand only.
3. **License.** MIT, Apache 2.0, BSD or ISC. Anything else needs the owner's approval.
4. **Maintenance.** Recent releases, open security issues, more than one maintainer if possible.
5. **Security.** Confirm the package is real (npm page, repo link, publish history, download count). Run `pnpm audit`. Check install scripts. See security.md section 9.

Approve by moving the row to the approved table with a version. An AI agent never adds a library on its own.

## Approved libraries (planned for v1)

| Area | Library | Version | Use | Why |
| --- | --- | --- | --- | --- |
| Framework | `next` | pin at P0-01 | App Router, build, routing | Owner's main stack, Vercel fit |
| UI | `react`, `react-dom` | pin at P0-01 | Components | Required by Next.js |
| Language | `typescript` | pin at P0-01 | Types | Strict mode |
| Styling | `tailwindcss` | pin at P0-01 | Utility styles over tokens | Fast, small output |
| Validation | `zod` | pin at P1-01 | Schemas for forms and stored data | One definition for types and checks |
| Forms | `react-hook-form`, `@hookform/resolvers` | pin at P2-02 | Form state and zod hookup | Small, accessible patterns |
| Icons | `lucide-react` | pin at P0-03 | Icons | Tree-shakable, consistent |
| PWA | See LD-02 | decide at P0-04 | Service worker and caching | Offline support |
| Fonts | `next/font` (part of `next`) | with `next` | Archivo, Inter, JetBrains Mono, self-hosted | No extra package |
| Test | `vitest`, `@testing-library/react`, `jsdom` | pin at P0-02 | Unit and component tests | Fast, simple |
| E2E | `@playwright/test`, `@axe-core/playwright` | pin at P0-02 | Browser tests and accessibility | Real browser checks |
| Lint | `eslint`, `eslint-plugin-sonarjs`, `prettier` | pin at P0-02 | Style and smells | See code-standards.md |
| Dead code | `knip` | pin at P0-02 | Unused files and exports | Smell gate |
| Duplicates | `jscpd` | pin at P0-02 | Duplicate code | Smell gate |
| Scripts | `tsx` | pin at P0-02 | Run TypeScript scripts | Simple |
| Git hooks | `husky`, `lint-staged` | pin at P0-02 | Pre-commit checks | Catch issues early |
| Seed data | `@faker-js/faker` | pin at P1-03 | Fake names and numbers in the seed script | Dev dependency only. Never in the browser bundle |

## Usage notes and gotchas

- **Next.js and storage.** `localStorage` does not exist during server rendering. Read it in effects or via `useSyncExternalStore`.
- **React Hook Form with zod.** Use the same schema for the form and the service. Do not write a second set of rules.
- **Tailwind and tokens.** Map token variables into the Tailwind theme once. Do not scatter raw values.
- **Faker.** Seed it with a fixed number so output is the same on every run. Use obviously fake patterns for phone numbers (for example `+256 700 000 001` upward). If a generated number could be real, change the pattern.
- **Playwright.** Use role and label queries. Test split-screen with two pages in one browser context.
- **Service worker.** Cache the app shell and fonts. Never cache anything that holds data in a way that hides changes after a reset.
- **Dates.** Use `Intl.DateTimeFormat` with the user's locale and the East Africa time zone for match times. No date library in v1.
- **Fonts.** Load through `next/font` so they are self-hosted at build time. Three families. Archivo is a variable-width font: check that its width axis works through `next/font` at P0-03.
- **Theme.** Own small inline script, no library. See ui-tokens.md section 14.

## Open library decisions

| ID | Question | Options | Decide at |
| --- | --- | --- | --- |
| LD-01 | Excel builder | Closed: no Excel library. Export is CSV, built by hand | Closed |
| LD-02 | PWA tooling | Serwist's Next.js integration, or a hand-written `public/sw.js`. Check the current Serwist docs for how it works with the Next.js build tool in use (webpack or Turbopack) before choosing | P0-04 |
| LD-03 | QR code | Closed: no QR code. The ticket uses a decorative pattern | Closed |
| LD-04 | Store subscription | Own small store with `useSyncExternalStore` (planned), or a state library | P1-02 |

For each decision, check the five questions above and write the result here.

## Banned libraries and alternatives

| Banned | Why | Use instead |
| --- | --- | --- |
| `moment` | Large and in maintenance mode | `Intl.DateTimeFormat` |
| `lodash` (full) | Large for what we use | Native array and object methods |
| `axios` | No network calls in v1 | `fetch` if ever needed |
| `next-pwa` | Check status before use. Prefer a maintained option | See LD-02 |
| `xlsx` from the npm registry | The registry copy has lagged behind and has had security advisories. Verify its current state before any use | See LD-01 |
| `jquery` | Not needed | React |
| CSS-in-JS runtimes (for example styled-components) | Runtime cost, conflicts with Tailwind | Tailwind plus tokens |
| Any analytics or tracking script | Privacy promise | Nothing |
| Any package suggested by an AI that you cannot find on npm with a real repo | May not exist or may be a look-alike | Verify first, or skip |
