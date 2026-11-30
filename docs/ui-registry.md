# UI registry

Status: Draft 0.2. Last updated: 2026-11-30. Every component is `planned` until its task is done. Values: [ui-tokens.md](ui-tokens.md). Behavior: [ui-rules.md](ui-rules.md).

## How to read an entry

| Column | Meaning |
| --- | --- |
| Name | Component name (`PascalCase`). File is `kebab-case.tsx` in the folder named in the group |
| Purpose | One line |
| Props | Main props. `?` means optional. Not a full type listing |
| States | The states the component must handle |
| Phase | Build task that creates it (see build-plan.md) |
| Status | `planned`, `in progress`, `done` |

## Where components live

- Generic: `src/components/ui/`
- Fan: `src/components/fan/`
- Organizer: `src/components/org/`
- Admin: `src/components/admin/`
- Shell: `src/components/shell/`
- Icons come from Lucide. No custom icon files in v1 except the app icons in `public/icons/`.

## Rules for changing entries

1. Add or change the entry in the same pull request as the component.
2. A new component needs a reason it cannot be built from existing ones.
3. A prop change that breaks callers needs every caller updated in the same pull request.
4. Status moves to `done` only when the component has tests, handles every listed state, and passes axe.

## Primitives (`ui/`)

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Button | Main action element | `variant` (primary, secondary, danger, text), `size`, `loading?`, `icon?` | default, hover, focus, disabled, loading | P0-03 | planned |
| IconButton | Icon-only action | `label` (required), `icon`, `variant` | default, focus, disabled | P0-03 | planned |
| TextField | Single line input with label, hint, error | `label`, `hint?`, `error?`, `inputMode?` | default, focus, error, disabled | P2-02 | planned |
| SelectField | Native select with label | `label`, `options`, `error?` | default, focus, error, disabled | P2-02 | planned |
| Checkbox | Checkbox with label | `label`, `checked`, `error?` | unchecked, checked, error, disabled | P2-02 | planned |
| SegmentedControl | Pick one of a few | `options`, `value` | default, focus, disabled | P3-07 | planned |
| Badge | Status with icon and word | `tone` (neutral, safe, caution, danger, info), `label`, `icon` | static | P2-04 | planned |
| Card | Grouped content | `as?`, `padding?` | static | P0-03 | planned |
| Dialog | Modal with focus trap | `title`, `open`, `onClose`, `initialFocus` | closed, open | P2-05 | planned |
| ConfirmDialog | Dialog for risky actions | `title`, `body`, `confirmLabel`, `tone`, `requireText?`, `requireReason?` | closed, open, invalid, submitting | P2-05 | planned |
| Toast | Short message | `tone`, `message` | entering, visible, leaving | P2-02 | planned |
| Banner | Persistent message | `tone`, `message`, `action?` | visible, dismissed | P2-01 | planned |
| Skeleton | Loading placeholder | `shape`, `lines?` | static | P2-04 | planned |
| EmptyState | Nothing to show | `message`, `action?` | static | P2-04 | planned |
| Table | Data table that turns into cards on small screens | `columns`, `rows`, `pageSize` | loading, empty, ready | P3-02 | planned |
| Pagination | Page controls | `page`, `pageCount`, `onChange` | first, middle, last | P3-02 | planned |
| Tabs | Switch views (fan top tabs) | `items`, `value` | default, focus | P2-01 | planned |
| Countdown | Time left display | `until`, `format` | running, done | P4-03 | planned |
| BarList | Horizontal bars with values. Rest grouped as Other. Text summary | `items` (label, value), `max?` (10), `summary` | empty, ready | P3-01 | planned |

## Fan (`fan/`)

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| TicketForm | Registration form (F-01) | `onSuccess` | idle, invalid, submitting, duplicate error | P2-02 | planned |
| StadiumMatchPicker | Pick stadium then match, or Other match with venue and date | `value`, `onChange`, `error?` | no stadium, no matches, ready, other match | P2-02 | planned |
| PhoneField | Phone with country code and format check | `value`, `onChange`, `error?` | default, invalid | P2-02 | planned |
| ConsentBlock | Checkbox and data notice | `checked`, `onChange`, `error?` | unchecked, checked, error | P2-02 | planned |
| OtpStep | Demo phone code entry | `phone`, `onVerified` | idle, invalid, verified | P2-03 | planned |
| TicketCard | Ticket stub design: live preview, saved ticket, My tickets | `registration?`, `draft?`, `compact?` | empty, filled, pending, active, helping, safe | P2-02 | planned |
| TicketList | List of the fan's tickets | `registrations` | loading, empty, ready | P2-04 | planned |
| SafetyActions | "I'm safe" and "I need help" | `registrationId` | idle, reason sheet open, sent | P2-06 | planned |
| HelpReasonSheet | Pick a reason for help | `onSelect` | open, selected | P2-06 | planned |
| DeleteDataDialog | Delete one or all registrations | `scope` | closed, open, done | P2-05 | planned |
| LanguageToggle | EN and SW switch | none | en, sw | P2-07 | planned |
| FanBroadcastToast | Shows an incoming broadcast on the fan view | `broadcast` | visible, dismissed | P3-06 | planned |
| MessageList | Fan's received broadcasts, newest first | `messages` | empty, ready | P3-06 | planned |

## Organizer (`org/`)

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| StatTile | One number with label | `label`, `value`, `delta?` | loading, ready | P3-01 | planned |
| UnassignedNote | Count of fans who chose Other match, with a link to the list | `count` | none, some | P3-01 | planned |
| FilterBar | Stadium, match, country filters | `value`, `onChange`, `scope` | default, active | P3-01 | planned |
| FanTable | Registration table | `rows`, `onReveal` | loading, empty, ready | P3-02 | planned |
| PhoneCell | Masked phone with Reveal | `registrationId`, `masked` | masked, confirming, revealed, hiding | P3-04 | planned |
| SearchBar | Find by ticket code or phone | `onSearch` | idle, searching, no result | P3-03 | planned |
| ExportDialog | Choose export options | `filters`, `rowCount` | closed, masked, full (needs reason), building, done, error | P3-05 | planned |
| BroadcastComposer | Template, audience, text | `scope` | empty, editing, over limit, confirming | P3-06 | planned |
| TemplatePicker | Choose a message template | `templates`, `onPick` | default | P3-06 | planned |
| PhonePreview | Phone mockup of the message | `body`, `language` | empty, filled | P3-06 | planned |
| DeliveryStatus | Delivery counts and states | `broadcastId` | queued, sending, done, done with failures | P3-06 | planned |
| IncidentList | Incidents with status control | `incidents` | empty, ready | P3-07 | planned |
| AuditTable | Audit entries | `entries`, `filters` | empty, ready | P3-08 | planned |

## Admin (`admin/`)

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| EntityTable | Table with edit action for orgs, stadiums, matches, users | `entity`, `rows`, `columns` | empty, ready | P4-01 | planned |
| EntityEditDialog | Edit one record | `entity`, `record` | closed, open, invalid, saving | P4-01 | planned |
| RetentionCard | Countdown, purge date, simulate purge | `endDate` | counting, purged | P4-03 | planned |
| ResetDemoButton | Reset demo data with confirm | none | idle, confirming, done | P4-04 | planned |

## Shell (`shell/`)

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| AppShell | Header, navigation, content area, footer notice | `role`, `children` | fan, org, admin | P2-01 | planned |
| DemoBanner | "Demo version" strip | none | visible | P2-01 | planned |
| IndependentNotice | "Not an official CAF or AFCON 2027 tool" | none | visible | P2-01 | planned |
| RoleSwitcher | Switch demo role | `current` | closed, open | P2-01 | planned |
| DemoLogin | Three one-tap accounts | none | idle | P2-01 | planned |
| ThemeSwitch | System, Light, Dark control in the header | none | system, light, dark | P0-08 | planned |
| BottomTabs | Phone navigation, at most 5 items, extra pages under More | `items`, `current` | default, focus, more open | P2-01 | planned |
| SideNav | Icon rail (768 to 1023 px) and 240 px sidebar (1024 px and up) | `items`, `current`, `variant` | rail, sidebar | P2-01 | planned |
| InstallPrompt | Prompt to install the PWA | none | hidden, available, installed | P5-02 | planned |
| OfflineBanner | Offline notice | none | hidden, offline | P5-02 | planned |
| SplitScreenDemo | Two framed views plus step list | `steps` | loading, ready | P5-01 | planned |
