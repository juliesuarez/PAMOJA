# PAMOJA Fan Register

An independent demo PWA for AFCON 2027 match-day fan registration and safety messages. It uses only fake data in the visitor's browser. It is not an official CAF or AFCON tool and sends no real SMS.

Fans can register a ticket, complete a demo phone-code step, view and delete their tickets, check in as safe, or ask for help. Organizers can view scoped, masked registrations, search and reveal a number with an audit entry, export CSV, send simulated broadcasts, and manage incidents. Admins can manage demo entities, inspect audit entries, reset data, and simulate retention purge. The app supports English and Swahili, light and dark themes, offline loading, and a split-screen pitch mode.

## Run locally

Use Node 24 and pnpm 12 (see `.nvmrc` and `packageManager` in `package.json`).

```bash
pnpm install --frozen-lockfile
pnpm dev
```

For production behavior, including the service worker and security headers:

```bash
pnpm build
pnpm start
```

`pnpm check` runs type, lint, unit, unused-code, duplicate-code, copy, docs, contrast and build checks. `pnpm test:e2e` runs the browser suite separately.

## Documentation and existing prototype

Start with [docs/README.md](docs/README.md), then [docs/progress-tracker.md](docs/progress-tracker.md). The existing [GitHub Pages prototype](https://juliesuarez.github.io/PAMOJA/) continues to use the root `index.html`; `prototype/index.html` is its preserved source copy. The new Next.js app needs server-capable hosting because root `middleware.ts` sets the security headers. It has not been published.

Before entering real data, complete the production gate in [docs/security.md](docs/security.md). Demo roles and browser storage do not provide real access control.
