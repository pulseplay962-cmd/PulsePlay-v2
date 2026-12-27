-- Stage 1 analytics metadata migration draft.
-- Apply only through the normal Supabase migration/review process after approval.
-- This file is documentation only; it has NOT been run against the live project.

alter table public.analytics_events
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_term text,
  add column if not exists utm_content text,
  add column if not exists device_category text;

do $
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'analytics_events_device_category_check'
      and conrelid = 'public.analytics_events'::regclass
  ) then
    alter table public.analytics_events
      add constraint analytics_events_device_category_check
      check (
        device_category is null
        or device_category in ('mobile', 'tablet', 'desktop', 'unknown')
      );
  end if;
end
$;

comment on column public.analytics_events.utm_source is 'First-touch UTM source for the current browser session.';
comment on column public.analytics_events.utm_medium is 'First-touch UTM medium for the current browser session.';
comment on column public.analytics_events.utm_campaign is 'First-touch UTM campaign for the current browser session.';
comment on column public.analytics_events.utm_term is 'First-touch UTM term for the current browser session.';
comment on column public.analytics_events.utm_content is 'First-touch UTM content for the current browser session.';
comment on column public.analytics_events.device_category is 'Coarse browser device category; not a device fingerprint.';
