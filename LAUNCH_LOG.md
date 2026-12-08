# Tailored — development and launch log

Last updated: December 8, 2026

## Project goal
Simple mobile-friendly public website and a separate management dashboard for Tailored Acoustic Duo, covering shows, media and email. Avoid repeated logins while protecting private data.

## Current deployment
- Repository: Dmurrphy/Tailored-website (main).
- Hosting: Cloudflare Workers, not Pages. Wrangler currently serves ./public as static assets.
- Website: https://tailored-website.staggardband.workers.dev/
- Management: https://tailored-website.staggardband.workers.dev/manage/
- Planned custom domain: TailoredAcoustic.com (purchase and availability not yet confirmed).

## Status legend
- CONFIRMED: user has observed the feature working.
- BUILT: code exists; functionality has not been verified end to end.
- PENDING: additional work/configuration required.

## Public website
- BUILT: entrance screen with photo and ENTER button, branded hero/logo, dark design, music/genre description, upcoming shows section, duo section.
- PENDING: final artist list, duo bio/photo if desired, demo video and launch-ready booking/contact details.
- PENDING: integrate live shows and published media into public/index.html (the deployed homepage). Earlier feed integration was committed to root index.html, which is outside the deployed asset directory.
- PENDING: purchase/connect domain, verify HTTPS and mobile/desktop layout.

## Management dashboard
- CONFIRMED: dashboard preview visible to user after relocation into public/manage/index.html.
- BUILT: Shows tab: venue, location, date, time, details, event link; create, edit and delete controls.
- BUILT: Media tab: image upload (PNG/JPEG/WebP, up to 5 MB), HTTPS media/demo links, private/published state, unpublish/delete controls.
- BUILT: Email tab: inbox, sent, open message, compose and reply controls.
- PENDING: email delete/archive, pagination, delivery and inbound receiving tests.
- BUILT: preview mode disables save/send actions when backend is unavailable; not a functioning production admin yet.

## Backend and authorization
- BUILT: prototype Pages-style handler at functions/api/tailored/[[path]].js for sessions, shows, media, public feed and Resend email.
- BLOCKER: current site is a static Workers deployment; Pages handler is not executed. Adapt handler to Workers fetch entry point and configure Wrangler assets/API routing.
- PENDING: configure persistent storage binding TAILORED_DATA (KV or suitable alternative) and ADMIN_KEY as a secret. No credentials in this public repository.
- BUILT (prototype only): one-time access key, random server-side session token, hashed session lookup, HttpOnly/Secure/SameSite cookie, 30-day expiry and disconnect.
- PENDING: test authorization, rate limit access-key attempts, validate record IDs and input, ensure only approved public media/show fields are exposed, test session revocation and cross-device access.
- PENDING: verify exact mailbox isolation before connecting Resend, especially if sharing an account with another project. Use dedicated credentials where feasible; no secret values in client code.
- PENDING: set RESEND_API_KEY and TAILORED_EMAIL server-side after domain/mailbox setup; verify DNS and inbound/outbound configuration. Consider storage limits and dedicated media storage for larger files.

## Launch checklist (in order)
- [ ] Adapt API for Cloudflare Workers, preserving existing public website.
- [ ] Configure storage and private device authorization.
- [ ] Test create/edit/delete show and automatic hiding of past shows in Central time.
- [ ] Verify public website reflects bookings and survives reloads/on another device.
- [ ] Test media upload, private vs published visibility, unpublish and delete.
- [ ] Record/edit demo, obtain approved video link, publish and verify playback.
- [ ] Confirm domain availability, purchase when approved, connect to Workers.
- [ ] Configure dedicated booking email; test inbound, outbound, reply, sent and delete/archive.
- [ ] Verify unauthorized visitors cannot read private data or modify content/send mail.
- [ ] Check public layout, links, contact details and admin workflow on phone and desktop.
- [ ] Owner approves launch; promote website and begin booking outreach.

## Change history
- Dec 7, 2026: Initial Tailored website and branding/entrance work.
- Dec 8, 2026: Prototype API committed (a8696324765dae795632a2604201890bcdc92c53).
- Dec 8, 2026: Management dashboard created (1128895fba72cf8da0a5431a77acc09624112281).
- Dec 8, 2026: Root homepage feed integration committed (b01ee46f539c0e5d54a686600a45820a402e0717); must port to deployed homepage.
- Dec 8, 2026: Management page moved into deployed public directory with preview mode (c895048d5f44af5479ce6bf6c6fe050022480527); user confirmed preview.
- Dec 8, 2026: Development and launch log established.

## Maintenance rule
Update this log with every meaningful change, including commit reference, test results, blockers, next step and whether a feature is actually operational. Never record secret values or private email contents here. Do not mark a feature confirmed merely because code was committed.
