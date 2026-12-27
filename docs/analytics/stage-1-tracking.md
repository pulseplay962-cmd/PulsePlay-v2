# PulsePlay Analytics — Stage 1 Tracking Repair

## Scope

This work is isolated to `feature/analytics-stage1-tracking`. It is not merged or deployed, and no live Supabase schema or policy has been changed.

## Changes in this branch

- Keep one session ID in memory if browser session storage is blocked, rather than generating a new session ID for each event.
- Capture first-touch `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, and `utm_content` values and retain them for the browser session.
- Record a coarse `device_category` (`mobile`, `tablet`, `desktop`, or `unknown`), not a device fingerprint.
- Suppress an immediate same-path page-view duplicate for 1.5 seconds to protect against React StrictMode effect replay. A later visit is still recorded.
- Record client-side error categories for window errors and unhandled promise rejections. Error messages and stack traces are deliberately not stored; repeated same-category errors are throttled for 10 seconds.
- Preserve the existing unique event ID, retry logic, and duplicate-safe upsert behavior.
- Keep the current RLS model unchanged: public visitors may insert events; only admins may read analytics rows.

## Database preparation

The existing `analytics_events.created_at` column is already `timestamptz not null default now()`, so the database continues to assign the event timestamp.

The new metadata columns were applied to the PulsePlay Supabase project using migration `20261227224446_analytics_events_campaign_device_metadata`. The migration is additive: it adds five nullable UTM fields, a nullable device category field, and a check constraint. Existing analytics rows are preserved. The live schema was queried after application and all six new columns were confirmed.

## Validation status

- Seven source-level checks passed during branch review.
- Four isolated helper tests for campaign parsing, control-character cleanup, value length limits, stored attribution parsing, and device classification passed in a local scratch test.
- The branch's complete `npm test`, TypeScript/Vite production build, and ESLint checks have not yet run. They remain required before Stage 1 can be marked complete.
- No live website, Render service, or Supabase database changes were made.
