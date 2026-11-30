# Pitch demo script

Status: Ready for fake-data demonstrations. Last updated: 2026-11-30.

1. Open `/` and explain that PAMOJA is an independent prototype for match-day safety registration. Point out the fake-data banner.
2. Open `/register/`. Choose a fixture or Other match, enter a clearly fake ticket and phone number, check consent, then complete the six-digit demo code step. Any six digits work in v1.
3. Open `/tickets/`. Show the masked phone and decorative ticket preview. Tap “I'm safe,” then “I need help” with a short reason. Explain that no real responder receives it.
4. Switch to a demo organizer role. On `/org/`, show the counts. On `/org/fans/`, filter and search a ticket, reveal a phone number, then show the audit entry in `/org/audit/`. Export masked CSV; full-number export requires a reason.
5. On `/org/broadcasts/`, choose a stadium and template, confirm the recipient count, and send. Open `/messages/` in the fan view to show the simulated delivery. `/demo/` presents fan and organizer frames side by side.
6. Switch to admin. Show organizations, stadiums, matches, demo users, audit, and retention. Do not purge or reset until the audience has seen the data you need.
7. Switch language and theme; optionally show a previously visited page offline. End by explaining that real deployment needs server-side authorization, genuine phone verification, approved fixture data, and a real messaging service.

Use only fake data. The existing GitHub Pages URL still serves the original prototype; the Next.js rebuild is local until publication is approved.
