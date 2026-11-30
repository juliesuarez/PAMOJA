# UI registry

Status: Implemented demo 0.3. Last updated: 2026-11-30. Values are in [ui-tokens.md](ui-tokens.md); interaction rules are in [ui-rules.md](ui-rules.md).

Most form fields, tables and status tiles are composed in their route page. Shared components are listed here; the exact file inventory is in [project-structure.md](project-structure.md).

| Component | File | Purpose and states |
| --- | --- | --- |
| `AppProvider` | `src/components/shell/app-provider.tsx` | Validated demo data, session, locale and theme; recovers invalid stored data |
| `AppShell` | `src/components/shell/app-shell.tsx` | Role switcher, responsive navigation, offline, update and storage banners |
| `TicketStub` | `src/components/fan/ticket-stub.tsx` | Decorative ticket preview with masked phone and match details |
| `ConfirmDialog` | `src/components/ui/confirm-dialog.tsx` | Accessible confirmation for reveal, delete, send, purge and reset |
| `BarChart` | `src/components/org/bar-chart.tsx` | Top-ten bar list with accessible text summary |
| `EntityManager` | `src/components/admin/entity-manager.tsx` | Admin create, edit, delete and confirmation for four entity collections |

The register page contains the live ticket form and demo code step. The tickets page contains check-in, help and deletion. The organizer pages contain search, filters, reveal, CSV export, broadcasts and incidents. Admin pages contain entity views, audit and retention. The split-screen demo is `src/app/demo/page.tsx`.

No standalone primitive library, toast system or skeleton system was built for v1. Native controls and the shared CSS classes carry those states. The browser accessibility test checks main public and organizer routes; broader device and screen-reader review remains part of the release gate.
