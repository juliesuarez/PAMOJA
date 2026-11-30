# Project structure

Status: Implemented 0.3. Last updated: 2026-11-30.

The Next.js application is in `src/`. The root `middleware.ts` sets security headers. The root `index.html` and `prototype/index.html` preserve the existing GitHub Pages prototype while the new app awaits deployment. `pnpm-lock.yaml` and `src/data/seed.json` are generated and committed; `.next/`, coverage and browser reports are ignored.

Core modules: `src/features/` holds browser-only domain rules, `src/lib/store/` validates and persists fake data, `src/data/seed.ts` produces the deterministic JSON loaded at startup, and `src/components/` holds the shared UI. Role layouts are demo guards and do not provide server-side authorization. See [architecture.md](architecture.md) and [security.md](security.md).

## File inventory

The docs check compares this table with every file under `src/`, `scripts/`, `public/`, `tests/` and `.github/`.

| Path | Purpose |
| --- | --- |
| `.github/pull_request_template.md` | Pull request checklist. |
| `.github/workflows/ci.yml` | Continuous integration workflow. |
| `public/icons/icon-192.png` | PWA app icon. |
| `public/icons/icon-512.png` | PWA app icon. |
| `public/icons/icon-maskable-512.png` | PWA app icon. |
| `public/manifest.webmanifest` | Manifest asset. |
| `public/sw.js` | Offline cache and update notification service worker. |
| `public/theme-init.js` | Restores saved theme and locale before first paint. |
| `scripts/check-contrast.ts` | Checks UI token contrast. |
| `scripts/check-docs.ts` | Verifies documentation links and exact file inventory. |
| `scripts/generate-seed.ts` | Regenerates the committed fake data. |
| `scripts/lint-copy.ts` | Checks UI copy. |
| `src/app/admin/audit/page.tsx` | Admin audit route and interaction. |
| `src/app/admin/layout.tsx` | Demo role guard and layout for admin. |
| `src/app/admin/matches/page.tsx` | Admin matches route and interaction. |
| `src/app/admin/more/page.tsx` | Admin more route and interaction. |
| `src/app/admin/organizations/page.tsx` | Admin organizations route and interaction. |
| `src/app/admin/page.tsx` | Admin route and interaction. |
| `src/app/admin/retention/page.tsx` | Admin retention route and interaction. |
| `src/app/admin/stadiums/page.tsx` | Admin stadiums route and interaction. |
| `src/app/admin/users/page.tsx` | Admin users route and interaction. |
| `src/app/demo/page.tsx` | Demo route and interaction. |
| `src/app/globals.css` | Global styles and design tokens. |
| `src/app/layout.tsx` | Root metadata, fonts, theme bootstrap and app shell. |
| `src/app/messages/page.tsx` | Messages route and interaction. |
| `src/app/offline/page.tsx` | Offline route and interaction. |
| `src/app/org/audit/page.tsx` | Org audit route and interaction. |
| `src/app/org/broadcasts/page.tsx` | Org broadcasts route and interaction. |
| `src/app/org/fans/page.tsx` | Org fans route and interaction. |
| `src/app/org/incidents/page.tsx` | Org incidents route and interaction. |
| `src/app/org/layout.tsx` | Demo role guard and layout for org. |
| `src/app/org/page.tsx` | Org route and interaction. |
| `src/app/page.tsx` | Landing page and role entry. |
| `src/app/register/page.tsx` | Register route and interaction. |
| `src/app/settings/page.tsx` | Settings route and interaction. |
| `src/app/tickets/page.tsx` | Tickets route and interaction. |
| `src/components/admin/entity-manager.tsx` | Entity manager UI component. |
| `src/components/fan/ticket-stub.tsx` | Ticket stub UI component. |
| `src/components/org/bar-chart.tsx` | Bar chart UI component. |
| `src/components/shell/app-provider.tsx` | Browser data, session, theme and language context. |
| `src/components/shell/app-shell.tsx` | Navigation, role switcher, banners and PWA registration. |
| `src/components/ui/confirm-dialog.tsx` | Confirm dialog UI component. |
| `src/data/countries.ts` | Countries module. |
| `src/data/seed.json` | Generated fake data loaded by the app. |
| `src/data/seed.ts` | Deterministic fake-data generator. |
| `src/features/admin/service.ts` | Admin domain service. |
| `src/features/context.ts` | Shared authorization, filters and audit helpers. |
| `src/features/organizer/service.ts` | Organizer domain service. |
| `src/features/registration/service.ts` | Registration domain service. |
| `src/features/service.test.ts` | Unit tests for domain services. |
| `src/features/service.ts` | Composes the domain services. |
| `src/features/session/service.ts` | Session domain service. |
| `src/i18n/en.json` | EN translations. |
| `src/i18n/sw.json` | SW translations. |
| `src/lib/bus.ts` | Bus module. |
| `src/lib/demo-state.test.ts` | Unit tests for locale, session, theme and event bus. |
| `src/lib/i18n.ts` | I18n module. |
| `src/lib/privacy.test.ts` | Unit tests for privacy helpers. |
| `src/lib/privacy.ts` | Privacy helpers and CSV generation. |
| `src/lib/session.ts` | Session module. |
| `src/lib/store/local-store.test.ts` | Unit tests for storage failure and cross-tab lifecycle. |
| `src/lib/store/local-store.ts` | Validated localStorage store with cross-tab updates. |
| `src/lib/store/memory-store.ts` | In-memory store for tests. |
| `src/lib/store/types.ts` | DataStore contract. |
| `src/lib/theme.ts` | Theme module. |
| `src/test/setup.ts` | Setup module. |
| `src/types/index.ts` | Index module. |
| `tests/e2e/a11y.spec.ts` | Accessibility checks for main routes. |
| `tests/e2e/broadcast-sync.spec.ts` | Split-screen broadcast synchronization flow. |
| `tests/e2e/fan-register.spec.ts` | Fan registration and ticket actions. |
| `tests/e2e/offline.spec.ts` | Offline loading after caching. |
| `tests/e2e/org-export.spec.ts` | Filtered and masked CSV export. |
| `tests/e2e/org-search-reveal.spec.ts` | Organizer search, reveal and audit. |

