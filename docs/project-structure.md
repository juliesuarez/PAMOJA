# Project structure

Status: Draft 0.2. Last updated: 2026-11-30. Nothing below exists until its build task is done (see [build-plan.md](build-plan.md)). Today the repo holds `LICENSE`, `README.md`, `index.html` and `docs/`. `index.html` moves to `prototype/index.html` at P0-01.

## Rules for keeping this file true

1. Every file or folder that is added, moved or deleted updates this file in the same change.
2. Every file has a one-line purpose. If you cannot write one, the file does not belong.
3. CI check Q-04 compares this tree to the repo and fails on a mismatch.
4. Generated files are marked `(generated)`. Do not edit them by hand.

## Repo root

```
pamoja/
  docs/                      The 15 docs described in README.md
  prototype/                 index.html, the reference prototype (read-only)
  public/                    Static files served as is
  scripts/                   Developer scripts (not shipped to the browser)
  src/                       All app code
  tests/                     End to end tests
  .github/                   CI and pull request template
  LICENSE                    License text
  README.md                  Project readme
  .env.example               Fake example values for env variables
  .gitignore                 Ignored files
  .nvmrc                     Node version
  eslint.config.mjs          Lint rules
  knip.json                  Unused code check settings
  .jscpd.json                Duplicate code check settings
  next.config.ts             Next.js config and security headers
  package.json               Scripts and dependencies
  playwright.config.ts       End to end test config
  pnpm-lock.yaml (generated) Locked dependency versions
  postcss.config.mjs         Tailwind via PostCSS
  tsconfig.json              TypeScript strict config
  vitest.config.ts           Unit test config
```

## public/

```
public/
  manifest.webmanifest       PWA name, colors, icons
  icons/
    icon-192.png             Home screen icon
    icon-512.png             Large icon
    icon-maskable-512.png    Icon safe for round masks
```

## scripts/

```
scripts/
  generate-seed.ts           Builds src/data/seed.json from a fixed random seed
  lint-copy.ts               Finds banned words and em dashes in src/ and docs/
  check-docs.ts              Checks doc links and this file against the repo
  check-contrast.ts          Checks token color pairs against contrast rules
```

## src/app/ (routes)

```
src/app/
  layout.tsx                 Root layout, fonts, theme, demo banner
  globals.css                Tailwind import and design token variables
  page.tsx                   Landing page with role chooser
  sw.ts                      Service worker source
  offline/page.tsx           Page shown when offline and not cached
  (fan)/
    register/page.tsx        Ticket registration form
    tickets/page.tsx         My tickets list
    tickets/[id]/page.tsx    One ticket with safety actions
    settings/page.tsx        Language and delete my data
  org/
    layout.tsx               Org role guard and org navigation
    page.tsx                 Dashboard
    fans/page.tsx            Fan list, search and export
    broadcasts/page.tsx      Compose and history
    incidents/page.tsx       Incident list
    audit/page.tsx           Own organization audit entries
  admin/
    layout.tsx               Admin role guard and navigation
    page.tsx                 Admin overview
    organizations/page.tsx   Organizations table
    stadiums/page.tsx        Stadiums table
    matches/page.tsx         Matches table
    users/page.tsx           Demo users table
    audit/page.tsx           Full audit log
    retention/page.tsx       Retention clock and purge simulation
  demo/page.tsx              Split-screen demo mode
```

## src/components/

```
src/components/
  ui/                        Generic pieces (button, input, dialog, table, toast ...)
  fan/                       Fan screens' pieces (ticket form, ticket card, safety actions)
  org/                       Organizer pieces (stat tiles, fan table, broadcast composer)
  admin/                     Admin pieces (entity table, audit table, retention card)
  shell/                     App shell, navigation (bottom tabs, rail, sidebar), theme switch, role switcher, demo banner, install prompt
```

The full list of components and their props is in [ui-registry.md](ui-registry.md).

## src/features/

```
src/features/
  registration/              service.ts, schema.ts, hooks.ts, registration.test.ts
  search/                    service.ts, hooks.ts, search.test.ts
  reveal/                    service.ts, hooks.ts, reveal.test.ts
  export/                    service.ts, export.test.ts
  broadcast/                 service.ts, schema.ts, templates.ts, hooks.ts, broadcast.test.ts
  incident/                  service.ts, schema.ts, hooks.ts, incident.test.ts
  audit/                     service.ts, hooks.ts, audit.test.ts
  retention/                 service.ts, retention.test.ts
  admin/                     service.ts, schema.ts, hooks.ts, admin.test.ts
  demo/                      steps.ts, hooks.ts
```

## src/lib/

```
src/lib/
  store/
    types.ts                 DataStore interface
    local-store.ts           localStorage implementation
    memory-store.ts          In-memory implementation for tests
    seed-loader.ts           Loads and validates seed data
  session.ts                 Demo login and current role
  bus.ts                     BroadcastChannel event bus with fallback
  i18n.ts                    Language choice and text lookup
  theme.ts                   Theme choice (System, Light, Dark) and before-paint script
  export.ts                  CSV builder and cell safety
  privacy.ts                 Phone masking, ticket code normalizing, retention dates
  result.ts                  Result type helpers
```

## src/other

```
src/data/seed.json (generated)  Fake users, orgs, stadiums, matches, registrations
src/i18n/en.json                English text
src/i18n/sw.json                Swahili text
src/types/index.ts              Shared types
src/test/setup.ts               Test setup
```

## tests/

```
tests/
  e2e/
    fan-register.spec.ts     Fan registers a ticket
    org-search-reveal.spec.ts Search, reveal, audit entry
    org-export.spec.ts       Export with and without full numbers
    broadcast-sync.spec.ts   Broadcast appears on fan view
    a11y.spec.ts             axe checks on every route
    offline.spec.ts          Register form works offline
```

Unit tests sit next to the code they test (`*.test.ts`).

## .github/

```
.github/
  workflows/ci.yml           Runs all checks on pull requests
  pull_request_template.md   Checklist: docs updated, tests added, security reviewed
```

## Generated files

`pnpm-lock.yaml`, `src/data/seed.json`, `.next/`, `coverage/`, `playwright-report/`. The first two are committed. The rest are ignored by Git.

## Where tests go

- Unit tests: next to the file, same name plus `.test.ts`.
- Component tests: next to the component, `*.test.tsx`.
- End to end: `tests/e2e/`.

## Naming rules

- Folders and files: `kebab-case`. React component files: `kebab-case.tsx`, component name in `PascalCase`.
- Hooks start with `use`. Types and interfaces: `PascalCase`. Constants: `SCREAMING_SNAKE_CASE` only for true constants.
- One main export per file. No `utils.ts` or `helpers.ts` dumping grounds. Name the file for what it does.
- Env variables: `NEXT_PUBLIC_` prefix only for values safe in the browser.

## Where shared or special files live

| Thing | Location |
| --- | --- |
| Shared types | `src/types/index.ts` |
| Design tokens | `src/app/globals.css` (values documented in ui-tokens.md) |
| UI text | `src/i18n/*.json` |
| Fake data | `src/data/seed.json` |
| Security headers | `next.config.ts` |
| Not built in v1 (v2 only) | `prisma/schema.prisma`, `src/lib/auth.ts`. Do not create until v2 starts |
